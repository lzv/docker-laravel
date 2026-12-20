/**
 * A brief explanation for "project.json":
 * Here is the content of project.json file, this is the global configuration for your game, you can modify it
 * to customize some behavior.
 * The detail of each field is under it.
 {
    "project_type": "javascript",
    // "project_type" indicate the program language of your project, you can ignore this field

    "debugMode"     : 1,
    // "debugMode" possible values :
    //      0 - No message will be printed.
    //      1 - cc.error, cc.assert, cc.warn, cc.log will print in console.
    //      2 - cc.error, cc.assert, cc.warn will print in console.
    //      3 - cc.error, cc.assert will print in console.
    //      4 - cc.error, cc.assert, cc.warn, cc.log will print on canvas, available only on web.
    //      5 - cc.error, cc.assert, cc.warn will print on canvas, available only on web.
    //      6 - cc.error, cc.assert will print on canvas, available only on web.

    "showFPS"       : true,
    // Left bottom corner fps information will show when "showFPS" equals true, otherwise it will be hide.

    "frameRate"     : 60,
    // "frameRate" set the wanted frame rate for your game, but the real fps depends on your game implementation
    // and the running environment.

    "id"            : "gameCanvas",
    // "gameCanvas" sets the id of your canvas element on the web page, it's useful only on web.

    "renderMode"    : 0,
    // "renderMode" sets the renderer type, only useful on web :
    //      0 - Automatically chosen by engine
    //      1 - Forced to use canvas renderer
    //      2 - Forced to use WebGL renderer, but this will be ignored on mobile browsers

    "engineDir"     : "frameworks/cocos2d-html5/",
    // In debug mode, if you use the whole engine to develop your game, you should specify its relative path
    // with "engineDir", but if you are using a single engine file, you can ignore it.

    "modules"       : ["cocos2d"],
    // "modules" defines which modules you will need in your game, it's useful only on web,
    // using this can greatly reduce your game's resource size, and the cocos console tool
    // can package your game with only the modules you set.
    // For details about modules definitions, you can refer to "../../frameworks/cocos2d-html5/modulesConfig.json".

    "jsList"        : [
    ]
    // "jsList" sets the list of js files in your game.
 }
 *
 */

// Мои данные, методы, конструкторы, и т.п. Не засорять глобальное простанство!
var kg = {};

// Начало пути для всех файлов.
kg.base_patch = "/play_ktweb/";

document["ccConfig"] = {

    "project_type": "javascript",

    "debugMode" : 1,
    "showFPS" : false,
    "frameRate" : 60,
    "id" : "gameCanvas",
    "renderMode" : 0,
    "engineDir": kg.base_patch + "js/cocos2d-html5",

    "modules" : ["cocos2d"],

    "jsList" : [
        kg.base_patch + "js/resource.js",
        kg.base_patch + "js/IntRect.js",
        kg.base_patch + "js/utils.js",
        kg.base_patch + "js/db.js",
        kg.base_patch + "js/InputManager.js",
        kg.base_patch + "js/BoolBitMap.js",
        kg.base_patch + "js/ObjectsParams.js",
        kg.base_patch + "js/MapObject.js",
        kg.base_patch + "js/CharWeapon.js",
        kg.base_patch + "js/AttackStates/AttackState.js",
        kg.base_patch + "js/AttackStates/NoAttack.js",
        kg.base_patch + "js/AttackStates/AttackDirection.js",
        kg.base_patch + "js/AttackStates/AttackObject.js",
        kg.base_patch + "js/AttackStates/AttackDirectionWhileChase.js",
        kg.base_patch + "js/AttackStates/EnemyNoAttack.js",
        kg.base_patch + "js/AttackStates/EnemyAttack.js",
        kg.base_patch + "js/MoveStates/MoveState.js",
        kg.base_patch + "js/MoveStates/StandStill.js",
        kg.base_patch + "js/MoveStates/MoveToVector.js",
        kg.base_patch + "js/MoveStates/MoveToPoint.js",
        kg.base_patch + "js/MoveStates/MoveChase.js",
        kg.base_patch + "js/MoveStates/EnemyWait.js",
        kg.base_patch + "js/MoveStates/EnemyReturnToBase.js",
        kg.base_patch + "js/MoveStates/EnemyChase.js",
        kg.base_patch + "js/MapActors/MapActor.js",
        kg.base_patch + "js/MapActors/Character.js",
        kg.base_patch + "js/MapActors/Enemy.js",
        kg.base_patch + "js/Menu/NormalMenuItemLabel.js",
        kg.base_patch + "js/Menu/MouseAndKeyMenu.js",
        kg.base_patch + "js/Scenes/correction_LoaderScene.js",
        kg.base_patch + "js/Scenes/GameScreen.js",
        kg.base_patch + "js/Interface.js",
        kg.base_patch + "js/Scenes/StartScreen.js",
        kg.base_patch + "js/Scenes/InfoScreen.js",
        kg.base_patch + "js/Scenes/DeadScreen.js",
        kg.base_patch + "js/Scenes/PauseScreen.js",
        kg.base_patch + "js/Scenes/PlayScreen.js"
    ]
};

// Шаблон пути к фоновому изображению карты.
kg.maps_templ_bg = kg.base_patch + "res/maps/#MAP_NUMBER#_bg.png";
// Шаблон пути к файлу с данными о карте атаки.
kg.maps_templ_attack = kg.base_patch + "res/maps/#MAP_NUMBER#_attack.txt";
// Шаблон пути к файлу с данными о карте движения.
kg.maps_templ_move = kg.base_patch + "res/maps/#MAP_NUMBER#_move.txt";
// Шаблон пути к файлу с данными о карте движения (поиск пути).
kg.maps_templ_move_fp = kg.base_patch + "res/maps/#MAP_NUMBER#_move_fp.txt";

// Шаблоны для анимаций.
kg.anim_templ = {};
kg.anim_templ.portal = kg.base_patch + "res/building/portal/portal_#NUM#.png";
kg.anim_templ.level_up = kg.base_patch + "res/level_up_#NUM#.png";

// Конструкторы сцен.
kg.scenes = {};

// Остальные конструкторы.
kg.ctors = {};

// Различные фабричные функции.
kg.factory = {};

// Ресурсы, разделенные по сценам, для предзагрузки.
kg.res = {};
// Тоже разделенные по сценам, но только массивы с именами файлов.
kg.res_arr = {};

// Параметры объектов, которые не меняются в процессе игры.
kg.obj_params = {};

// Хранение данных, их сохранение и загрузка (в пределах сессии).
kg.db = {};
// Текущие данные, меняющиеся в процессе игры.
kg.db.data = null;
// Сохраненные данные.
kg.db.save = null;
// Набор функций для работы с данными.
kg.db.f = {};
// Набор констант и данных для работы функций.
kg.db.c = {};

// Набор функций для удобного выполнения разных операций.
kg.utils = {};

// Коды клавиш клавиатуры: буквы - число.
kg.keys_codes = function ()
{
    var i, result = {}, letters = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M",
                                   "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"];
    for (i = 0; i < letters.length; ++i) result[letters[i]] = i + 65;

    result["LEFT_ARROW"] = 37;
    result["RIGHT_ARROW"] = 39;
    result["UP_ARROW"] = 38;
    result["DOWN_ARROW"] = 40;
    result["CTRL"] = 17;
    result["ALT"] = 18;
    result["SHIFT"] = 16;
    result["ENTER"] = 13;
    result["ESC"] = 27;

    return result;
}();

// И наоборот: число - буквы.
kg.codes_keys = function ()
{
    var i, result = {};
    for (i in kg.keys_codes) result[kg.keys_codes[i]] = i;
    return result;
}();

