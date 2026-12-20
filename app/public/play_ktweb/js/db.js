/**
 * Код типов простых объектов для использования в БД.
 * Свойство: код типа в программе. Значение: строка, код типа в БД.
 */
kg.db.c.simple_object_db_codes = {
    HEALTH_POTION : "health_potion"
};

// --------------------------------------------------------------------------------

/**
 * @param {String} type
 * @return {String}
 */
kg.db.f.simple_object_type_to_code = function (type)
{
    if (type in kg.db.c.simple_object_db_codes) return kg.db.c.simple_object_db_codes[type];
    else return "";
};

// --------------------------------------------------------------------------------

/**
 * @param {String} code
 * @return {String}
 */
kg.db.f.simple_object_code_to_type = function (code)
{
    var i;
    for (i in kg.db.c.simple_object_db_codes)
        if (kg.db.c.simple_object_db_codes[i] == code) return i;
    return "";
};

// --------------------------------------------------------------------------------

/**
 * Возвращает true, если игра была сохранена, иначе false.
 * @return {boolean}
 */
kg.db.f.is_save_exist = function ()
{
    return !!kg.db.save;
};

// --------------------------------------------------------------------------------

/**
 * Сохраняет или загружает игру, в зависимости от параметра.
 * @param {Boolean} save - если true, то игра сохраняется, иначе загружается.
 * @return {boolean}
 */
kg.db.f.load_or_save = function (save)
{
    // Сохранять можно только инициализированную БД. Загружать можно, только если сохранение существует.
    if ((save && kg.db.data) || (!save && kg.db.f.is_save_exist()))
    {
        if (save) kg.db.save = kg.utils.copyDataObject(kg.db.data);
        else kg.db.data = kg.utils.copyDataObject(kg.db.save);
        return true;
    }
    else {
        return false;
    }
};

// --------------------------------------------------------------------------------

/**
 * Сохраняет игру.
 */
kg.db.f.save = function ()
{
    kg.db.f.load_or_save(true);
};

// --------------------------------------------------------------------------------

/**
 * Загружает игру.
 */
kg.db.f.load = function ()
{
    kg.db.f.load_or_save(false);
};

// --------------------------------------------------------------------------------

/**
 * Возвращает значение свойства персонажа, если оно существует. Иначе null.
 * @param {String} name
 * @return {*}
 */
kg.db.f.get_character_value = function (name)
{
    var i, len, values;

    if (kg.db.data && (values = kg.db.data.character_values) && (len = values.length) > 0)
        for (i = 0; i < len; ++i)
            if (values[i].code == name) return values[i].value;

    return null;
};

// --------------------------------------------------------------------------------

/**
 * Устанавливает значение свойства персонажа, если оно существует.
 * @param {String} name
 * @param {*} val
 */
kg.db.f.set_character_value = function (name, val)
{
    var i, len, values;

    if (kg.db.data && (values = kg.db.data.character_values) && (len = values.length) > 0)
        for (i = 0; i < len; ++i)
            if (values[i].code == name)
            {
                values[i].value = val;
                break;
            }
};

// --------------------------------------------------------------------------------

/**
 * Возвращает массив объектов оружия на указанной карте.
 * @param {Number} map_number
 * @return {Array}
 */
kg.db.f.get_weapons_on_map = function (map_number)
{
    var result = [], weapons;
    if (kg.db.data && (weapons = kg.db.data.weapons_on_maps))
    {
        result = weapons.filter(function (element, index, self_array) {return element["map_number"] == map_number;});
        result = kg.utils.copyDataObject(result);
        result.forEach(function (element, index, self_array)
        {
            self_array[index].code = element["weapon_code"];
            self_array[index].x = element.pos_x;
            self_array[index].y = element.pos_y;
        });
    }
    return result;
};

// --------------------------------------------------------------------------------

/**
 * Возвращает массив объектов патронов на указанной карте.
 * @param {Number} map_number
 * @return {Array}
 */
kg.db.f.get_bullets_on_map = function (map_number)
{
    var result = [], bullets;
    if (kg.db.data && (bullets = kg.db.data.bullets_on_maps))
    {
        result = bullets.filter(function (element, index, self_array) {return element["map_number"] == map_number;});
        result = kg.utils.copyDataObject(result);
        result.forEach(function (element, index, self_array)
        {
            self_array[index].code = element.bullet_code;
            self_array[index].x = element.pos_x;
            self_array[index].y = element.pos_y;
        });
    }
    return result;
};

// --------------------------------------------------------------------------------

/**
 * Возвращает массив объектов простых предметов на указанной карте.
 * @param {Number} map_number
 * @return {Array}
 */
kg.db.f.get_simple_objects_on_map = function (map_number)
{
    var result = [], simples;
    if (kg.db.data && (simples = kg.db.data.simple_objects))
    {
        result = simples.filter(function (element, index, self_array) {return element["map_number"] == map_number;});
        result = kg.utils.copyDataObject(result);
        result.forEach(function (element, index, self_array) {
            element["type"] = kg.db.f.simple_object_code_to_type(element["type"]);
            self_array[index].x = element.pos_x;
            self_array[index].y = element.pos_y;
        });
    }
    return result;
};

// --------------------------------------------------------------------------------

/**
 * Возвращает массив объектов врагов на указанной карте.
 * @param {Number} map_number
 * @return {Array}
 */
kg.db.f.get_enemies_on_map = function (map_number)
{
    var result = [], enemies;
    if (kg.db.data && (enemies = kg.db.data.enemies))
    {
        result = enemies.filter(function (element, index, self_array) {return element["map_number"] == map_number;});
        result = kg.utils.copyDataObject(result);
        result.forEach(function (element, index, self_array)
        {
            self_array[index].x = element.pos_x;
            self_array[index].y = element.pos_y;
        });
    }
    return result;
};

// --------------------------------------------------------------------------------

// Здесь перечислены методы, которые есть в cpp-коде, но сделаны для полноты картины,
// и в текущем варианте игры не нужны. Поэтому, что бы не писать лишнего javascript,
// я отмечу их таким образом.

kg.db.f.add_weapon_on_map = undefined;
kg.db.f.add_bullet_on_map = undefined;
kg.db.f.add_simple_object_on_map = undefined;
kg.db.f.add_enemy_on_map = undefined;

kg.db.f.get_enemy = undefined;
kg.db.f.update_enemy = undefined;

// --------------------------------------------------------------------------------

/**
 * Возвращает индекс элемента массива, свойство id которого равно переданному параметру find_id.
 * @param {Array} obj_arr - массив объектов, у которых есть свойство id.
 * @param {Number} find_id - искомое значение свойства id.
 * @return {number}
 */
kg.db.f.get_index_by_id = function (obj_arr, find_id)
{
    var i, len = obj_arr.length;
    for (i = 0; i < len; ++i)
        if (obj_arr[i]["id"] == find_id) return i;
    return -1;
};

// --------------------------------------------------------------------------------

/**
 * Ищет объект с указанным значением свойства id, и если находит, удаляет его из массива.
 * @param {Array} obj_arr - массив объектов, у которых есть свойство id.
 * @param {Number} del_id - искомое значение свойства id.
 */
kg.db.f.delete_element_by_id = function (obj_arr, del_id)
{
    var index = kg.db.f.get_index_by_id(obj_arr, del_id);
    if (index >= 0) obj_arr.splice(index, 1);
};

// --------------------------------------------------------------------------------

// Функции удаления записей из БД.

kg.db.f.delete_weapon_from_map = function (del_id)
{
    if (kg.db.data) kg.db.f.delete_element_by_id(kg.db.data.weapons_on_maps, del_id);
};

kg.db.f.delete_bullet_from_map = function (del_id)
{
    if (kg.db.data) kg.db.f.delete_element_by_id(kg.db.data.bullets_on_maps, del_id);
};

kg.db.f.delete_simple_object_from_map = function (del_id)
{
    if (kg.db.data) kg.db.f.delete_element_by_id(kg.db.data.simple_objects, del_id);
};

kg.db.f.delete_enemy_from_map = function (del_id)
{
    if (kg.db.data) kg.db.f.delete_element_by_id(kg.db.data.enemies, del_id);
};

// --------------------------------------------------------------------------------

/**
 * Возвращает значение свойства prop_name у врага с id равному find_id.
 * @param {Number} find_id
 * @param {String} prop_name
 * @return {*}
 */
kg.db.f.get_enemy_field = function (find_id, prop_name)
{
    var index, enemy;
    if (kg.db.data)
    {
        index = kg.db.f.get_index_by_id(kg.db.data.enemies, find_id);
        if (index >= 0 && (enemy = kg.db.data.enemies[index]) && (prop_name in enemy))
            return enemy[prop_name];
    }
    return null;
};

// --------------------------------------------------------------------------------

/**
 * Задает значение prop_value свойству prop_name у врага с id равному find_id.
 * @param {Number} find_id
 * @param {String} prop_name
 * @param {*} prop_value
 */
kg.db.f.update_enemy_field = function (find_id, prop_name, prop_value)
{
    var index, enemy;
    if (kg.db.data)
    {
        index = kg.db.f.get_index_by_id(kg.db.data.enemies, find_id);
        if (index >= 0 && (enemy = kg.db.data.enemies[index]) && (prop_name in enemy))
            enemy[prop_name] = prop_value;
    }
};

// --------------------------------------------------------------------------------

/**
 * Перезаписывает kg.db.data стартовыми данными.
 */
kg.db.f.init_default_values = function ()
{
    /**
     * Возвращается объект с заданными свойствами заданных значений.
     * @param {Array} names - массив названий полей
     * @param {Array} values - массив значений
     * @return {Object}
     */
    function createDataObject (names, values)
    {
        var i, len = names.length, result = {};
        for (i = 0; i < len; ++i) result[names[i]] = values[i];
        return result;
    }

    /**
     * Возвращает массив объектов-записей в таблице БД.
     * @param {Array} names - массив имен полей
     * @param {Array} data - массив массивов записей
     * @return {Array}
     */
    function createTableArray (names, data)
    {
        var i, len = data.length, result = [];
        for (i = 0; i < len; ++i) result.push(createDataObject(names, data[i]));
        return result;
    }

    var field_names, character_values_data, weapons_on_maps_data, bullets_on_maps_data,
        simple_objects_data, enemies_data, hp_code;

    kg.db.data = {
        character_values : [],
        weapons_on_maps : [],
        bullets_on_maps : [],
        simple_objects : [],
        enemies : []
    };

    field_names = {
        character_values : ["code", "value"],
        weapons_on_maps : ["id", "map_number", "weapon_code", "pos_x", "pos_y"],
        bullets_on_maps : ["id", "map_number", "bullet_code", "pos_x", "pos_y", "count"],
        simple_objects : ["id", "map_number", "type", "code", "pos_x", "pos_y"],
        enemies : ["id", "map_number", "type_code", "base_x", "base_y", "pos_x", "pos_y",
                   "weapon1", "weapon2", "bullets", "strength", "accuracy", "angle", "damage"]
    };

    // "code", "value"
    character_values_data = [
        ["strength",        1],           /* Сила */
        ["accuracy",        1],           /* Точность */
        ["free_CP",         1],           /* Свободные поинты характеристик. */
        ["experience",      0],           /* Опыт */
        ["hits_damage",     0],           /* Текущий урон у хитов персонажа */
        ["level",           1],           /* Текущий уровень */
        ["map_number",      1],           /* Текущая карта */
        ["pos_x",           107],       /* Текущая координата x */
        ["pos_y",           739],       /* Текущая координата y */
        ["pistol_bullets",  0],           /* Количество патронов для пистолета */
        ["machine_bullets", 0],           /* Количество патронов для автомата */
        ["weapon",          "small_sword"], /* Текущее оружие */
        ["rotate_angle",    0]          /* Угол поворота от вектора (1, 0) по часовой стрелке в градусах */
    ];

    kg.db.data.character_values = createTableArray(field_names.character_values, character_values_data);

    // "map_number", "weapon_code", "pos_x", "pos_y"
    (weapons_on_maps_data = [
        [1, "long_sword", 730, 500],
        [1, "axe", 633, 1600],
        [1, "postol", 1660, 1600],
        [1, "mashine", 1356, 1100]
    ]).forEach(function(element, index, self_array){element.unshift(index + 1);});

    kg.db.data.weapons_on_maps = createTableArray(field_names.weapons_on_maps, weapons_on_maps_data);

    // "map_number", "bullet_code", "pos_x", "pos_y", "count"
    (bullets_on_maps_data = [
        [1, "pistol_bullet", 830, 800, 15],
        [1, "machine_bullet", 1563, 1813, 25],
        [1, "machine_bullet", 1345, 1442, 31]
    ]).forEach(function(element, index, self_array){element.unshift(index + 1);});

    kg.db.data.bullets_on_maps = createTableArray(field_names.bullets_on_maps, bullets_on_maps_data);

    hp_code = kg.db.c.simple_object_db_codes.HEALTH_POTION;
    // "map_number", "type", "code", "pos_x", "pos_y"
    (simple_objects_data = [
        [1, hp_code, "health_small", 350, 700],
        [1, hp_code, "health_small", 1800, 1450],
        [1, hp_code, "health_big", 1635, 544],
        [2, hp_code, "health_big", 50, 40]
    ]).forEach(function(element, index, self_array){element.unshift(index + 1);});

    kg.db.data.simple_objects = createTableArray(field_names.simple_objects, simple_objects_data);

    // "map_number", "type_code", "base_x", "base_y", "pos_x", "pos_y",
    // "weapon1", "weapon2", "bullets", "strength", "accuracy", "angle", "damage"
    (enemies_data = [
        [1, "green", 812, 1266, 812, 1266, "small_sword", "", 0, 1, 2, 0, 0],
        [1, "blue", 1378, 1416, 1378, 1416, "axe", "", 0, 2, 2, 0, 0],
        [1, "braun", 1420, 596, 1420, 596, "postol", "small_sword", 5, 2, 2, 0, 0],
        [3, "pink", 300, 450, 300, 450, "long_sword", "", 0, 3, 2, 0, 0],
        [3, "red", 450, 300, 450, 300, "long_sword", "", 0, 3, 2, 0, 0]
    ]).forEach(function(element, index, self_array){element.unshift(index + 1);});

    kg.db.data.enemies = createTableArray(field_names.enemies, enemies_data);
};
