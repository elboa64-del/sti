// Перепривязка потерянных исходников в открытом проекте After Effects.
// Запуск: File > Scripts > Run Script File...
(function () {
    if (!app.project) {
        alert("Сначала откройте проект.");
        return;
    }
    var root = Folder.selectDialog("Выберите папку, где сейчас лежат исходники");
    if (!root) return;

    // Индекс файлов по имени, включая подпапки.
    var index = {};
    function scan(folder) {
        var entries = folder.getFiles();
        for (var i = 0; i < entries.length; i++) {
            if (entries[i] instanceof Folder) {
                scan(entries[i]);
            } else {
                var key = decodeURI(entries[i].name).toLowerCase();
                if (!index[key]) index[key] = entries[i];
            }
        }
    }
    scan(root);

    var fixed = [];
    var failed = [];
    app.beginUndoGroup("Relink footage");
    for (var n = 1; n <= app.project.numItems; n++) {
        var item = app.project.item(n);
        if (!(item instanceof FootageItem) || !item.footageMissing) continue;

        var oldPath = item.mainSource.missingFootagePath || "";
        var name = oldPath.split(/[\\\/]/).pop() || item.name;
        var file = index[name.toLowerCase()];
        if (!file) {
            failed.push(name + " (файл не найден)");
            continue;
        }
        try {
            // Для секвенций имя кадра стоит в квадратных скобках и в индексе
            // не находится: их нужно заменить вручную.
            item.replace(file);
            fixed.push(name);
        } catch (e) {
            failed.push(name + " (" + e.toString() + ")");
        }
    }
    app.endUndoGroup();

    alert("Восстановлено: " + fixed.length +
        "\nНе восстановлено: " + failed.length +
        (failed.length ? "\n\n" + failed.join("\n") : ""));
})();
