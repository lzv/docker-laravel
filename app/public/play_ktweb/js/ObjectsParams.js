/**
 * Конструктор объекта, хранящего параметры анимации.
 * @param {string} fname_template       - шаблон полного имени файлов анимации. Номер кадра: #NUM#.
 * @param {int} frames_count            - количество файлов-картинок в анимации.
 * @param {float} delay_per_unit        - задержка между двумя кадрами в секундах.
 * @param {boolean} restore_orig_frame  - восстанавливать ли оригинальную картинку после анимации.
 * @param {int} start_num_from          - подставлять номера в шаблон, начиная с этого номера.
 * @param {int} first_frame_anim        - сдвинуть (циклически) начало анимации на этот номер файла.
 * @constructor
 */
kg.ctors.AnimationParams = function (
    fname_template, frames_count, delay_per_unit, restore_orig_frame, start_num_from, first_frame_anim
)
{
    this.fname_template = (fname_template === undefined ? "" : fname_template);
    this.frames_count = (frames_count === undefined ? 0 : frames_count);
    this.delay_per_unit = (delay_per_unit === undefined ? 0 : delay_per_unit);
    this.restore_orig_frame = (restore_orig_frame === undefined ? true : !!restore_orig_frame);
    this.start_num_from = (start_num_from === undefined ? 0 : start_num_from);
    this.first_frame_anim = (first_frame_anim === undefined ? 0 : first_frame_anim);
};

kg.ctors.AnimationParams.prototype = {

    is_valid : function ()
    {
        return this.fname_template.length > 0 && this.frames_count > 0;
    }
};

//--------------- Bullet ------------------------

kg.obj_params.get_bullet_params = function ()
{
    var BulletParams, all_bullet_params, result;

    /**
     * @param {string} code              - Кодовое имя объекта, идентификатор.
     * @param {string} character_db_code - Код параметра персонажа в таблице БД, в котором хранится количество патронов.
     * @param {string} name_for_user     - Нормальное имя объекта (для игрока).
     * @param {string} img_file_name     - Полный путь к картинке объекта.
     * @constructor
     */
    BulletParams = function (code, character_db_code, name_for_user, img_file_name)
    {
        this.code = code;
        this.character_db_code = character_db_code;
        this.name_for_user = name_for_user;
        this.img_file_name = img_file_name;
    };

    all_bullet_params = [
        new BulletParams("machine_bullet", "machine_bullets", "Патроны для автомата", res.objects_machine_bullet_png),
        new BulletParams("pistol_bullet", "pistol_bullets", "Патроны для пистолета", res.objects_pistol_bullet_png)
    ];

    /**
     * @param {string} code
     * @return {BulletParams}
     */
    result = function (code)
    {
        var i;
        for (i in all_bullet_params)
            if (all_bullet_params[i].code === code) return kg.utils.copyDataObject(all_bullet_params[i]);
        throw "Not found bullet code " + code;
    };

    return result;
}();

//--------------- Weapon ------------------------

kg.obj_params.get_weapon_params = function ()
{
    var WeaponParams, all_weapon_params, result;

    /**
     * @param {string} code           - Кодовое имя объекта, идентификатор.
     * @param {string} type           - Тип оружия - "MELEE" или "FIRE".
     * @param {string} bullet_code    - Код используемых патронов. Для оружия ближнего боя - пустая строка.
     * @param {string} name_for_user  - Нормальное имя объекта (для игрока).
     * @param {string} img_file_name  - Полный путь к картинке оружия.
     * @param {float} one_attack_time - Время в секундах на одну атаку.
     * @param {int} base_damage       - Базовый урон.
     * @param {float} radius          - Радиус действия оружия.
     * @param {float} char_pos_x      - Позиция на персонаже x.
     * @param {float} char_pos_y      - Позиция на персонаже y.
     * @param {float} flash_pos_x     - Позиция x спрайта вспышки на огнестрельном оружии.
     * @param {float} flash_pos_y     - Позиция y спрайта вспышки на огнестрельном оружии.
     * @constructor
     */
    WeaponParams = function (
        code, type, bullet_code, name_for_user, img_file_name, one_attack_time, base_damage,
        radius, char_pos_x, char_pos_y, flash_pos_x, flash_pos_y
    ) {
        this.code = code;
        this.type = type;
        this.bullet_code = bullet_code;
        this.name_for_user = name_for_user;
        this.img_file_name = img_file_name;
        this.one_attack_time = one_attack_time;
        this.base_damage = base_damage;
        this.radius = radius;
        this.char_pos_x = char_pos_x;
        this.char_pos_y = char_pos_y;
        this.flash_pos_x = flash_pos_x;
        this.flash_pos_y = flash_pos_y;
    };

    all_weapon_params = [
        new WeaponParams ("small_sword", "MELEE", "", "Кинжал", res.weapon_small_sword_png, 0.25, 3, 37, 46, 10, 0, 0),
        new WeaponParams ("long_sword", "MELEE", "", "Меч", res.weapon_long_sword_png, 0.7, 10, 79, 46, 10, 0, 0),
        new WeaponParams ("axe", "MELEE", "", "Топор", res.weapon_axe_png, 1.1, 15, 49, 44, 8, 0, 0),
        new WeaponParams ("postol", "FIRE", "pistol_bullet", "Пистолет", res.weapon_postol_png, 0.15, 3, 300, 30, 22, 25, 15),
        new WeaponParams ("mashine",  "FIRE", "machine_bullet", "Автомат", res.weapon_mashine_png, 0.07, 2, 550, 15, 22, 55, 9)
    ];

    /**
     * @param {string} code
     * @return {WeaponParams}
     */
    result = function (code)
    {
        var i;
        for (i in all_weapon_params)
            if (all_weapon_params[i].code === code) return kg.utils.copyDataObject(all_weapon_params[i]);
        throw "Not found weapon code " + code;
    };

    return result;
}();

//--------------- Transitions ------------------------

kg.obj_params.get_visible_transition_params = function ()
{
    var VisibleTransitionParams, all_visible_transitions_params, result;

    /**
     * @param {string} code
     * @param {string} img_file_name
     * @param {kg.ctors.AnimationParams} anim_params
     * @constructor
     */
    VisibleTransitionParams = function (code, img_file_name, anim_params)
    {
        this.code = code;
        this.img_file_name = img_file_name;
        this.anim_params = anim_params;
    };

    all_visible_transitions_params = [
        new VisibleTransitionParams(
            "portal", res.building_portal_portal_0_png,
            new kg.ctors.AnimationParams(kg.anim_templ.portal, 2, 0.5, false, 0, 0)
        )
    ];

    /**
     * @param {string} code
     * @return {VisibleTransitionParams}
     */
    result = function (code)
    {
        var i;
        for (i in all_visible_transitions_params)
            if (all_visible_transitions_params[i].code === code)
                return kg.utils.copyDataObject(all_visible_transitions_params[i]);
        throw "Not found visible transition params, code " + code;
    };

    return result;
}();

//--------------- Maps ------------------------

kg.obj_params.get_map_params = function ()
{
    var TransitionOnMapParams, MapParams, all_maps_params, result;

    /**
     * @param {string} type_code      - Код типа перехода. Если пустая строка, то переход невидимый.
     * @param {string} name_for_user  - Нормальное имя объекта (для игрока).
     * @param {float} pos_x           - Позиция объекта перехода на карте.
     * @param {float} pos_y
     * @param {float} ap_x            - AnchorPoint объекта перехода, значения от 0 до 1.
     * @param {float} ap_y
     * @param {float} width           - Если переход невидимый (нет спрайта), то используются эти параметры.
     * @param {float} height
     * @param {int} target_map_number - Номер карты назначения.
     * @param {float} target_pos_x    - Координаты прибытия на карте назначения.
     * @param {float} target_pos_y
     * @constructor
     */
    TransitionOnMapParams = function (
        type_code, name_for_user, pos_x, pos_y, ap_x, ap_y,
        width, height, target_map_number, target_pos_x, target_pos_y
    ) {
        this.type_code = type_code;
        this.name_for_user = name_for_user;
        this.pos_x = pos_x;
        this.pos_y = pos_y;
        this.ap_x = ap_x;
        this.ap_y = ap_y;
        this.width = width;
        this.height = height;
        this.target_map_number = target_map_number;
        this.target_pos_x = target_pos_x;
        this.target_pos_y = target_pos_y;
    };

    /**
     * @param {int} number
     * @param {Array} transitions - массив объектов TransitionOnMapParams
     * @constructor
     */
    MapParams = function (number, transitions)
    {
        this.number = number;
        this.transitions = transitions;
    };

    all_maps_params = [
        new MapParams(1, [
            new TransitionOnMapParams("portal", "Портал далее", 410, 215, 0.5, 0.5, 0, 0, 3, 130, 130),
            new TransitionOnMapParams("", "Вход в дом", 964, 1008, 0, 0.5, 29, 104, 2, 163, 125)
        ]),
        new MapParams(2, [
            new TransitionOnMapParams("", "Выход из дома", 161, 160, 0.5, 0, 79, 40, 1, 926, 1007)
        ]),
        new MapParams(3, [
            new TransitionOnMapParams("portal", "Портал назад", 45, 30, 0.5, 0.5, 0, 0, 1, 527, 213)
        ])
    ];

    /**
     * @param {int} number
     * @return {MapParams}
     */
    result = function (number)
    {
        var i;
        for (i in all_maps_params)
            if (all_maps_params[i].number === number)
                return kg.utils.copyDataObject(all_maps_params[i]);
        throw "Not found map params number " + number;
    };

    return result;
}();

//--------------- Health potion ------------------------

kg.obj_params.get_health_potion_map_params = function ()
{
    var HealthPotionMapParams, all_health_potions_params, result;

    /**
     * @param {string} code          - Код типа зелья.
     * @param {string} name_for_user - Нормальное имя объекта (для игрока).
     * @param {string} img_file_name - Полный путь к картинке.
     * @param {int} hp_count         - Сколько hp лечит.
     * @constructor
     */
    HealthPotionMapParams = function (code, name_for_user, img_file_name, hp_count)
    {
        this.code = code;
        this.name_for_user = name_for_user;
        this.img_file_name = img_file_name;
        this.hp_count = hp_count;
    };

    all_health_potions_params = [
        new HealthPotionMapParams("health_small", "Малое зелье лечения", res.objects_health_potion_small_png, 10),
        new HealthPotionMapParams("health_big", "Большое зелье лечения", res.objects_health_potion_big_png, 25)
    ];

    /**
     * @param {string} code
     * @return {HealthPotionMapParams}
     */
    result = function (code)
    {
        var i;
        for (i in all_health_potions_params)
            if (all_health_potions_params[i].code === code)
                return kg.utils.copyDataObject(all_health_potions_params[i]);
        throw "Not found health potion params, code " + code;
    };

    return result;
}();

//--------------- Enemies ------------------------

kg.obj_params.get_enemy_map_params = function ()
{
    var EnemyTypesParams, all_enemy_types, result;

    /**
     * @param {string} code          - Код типа врага.
     * @param {string} name_for_user - Нормальное имя объекта (для игрока).
     * @param {string} img_file_name - Полный путь к картинке.
     * @constructor
     */
    EnemyTypesParams = function (code, name_for_user, img_file_name)
    {
        this.code = code;
        this.name_for_user = name_for_user;
        this.img_file_name = img_file_name;
    };

    all_enemy_types = [
        new EnemyTypesParams("green", "Зеленый", res.enemies_green_png),
        new EnemyTypesParams("blue", "Синий", res.enemies_blue_png),
        new EnemyTypesParams("braun", "Коричневый", res.enemies_braun_png),
        new EnemyTypesParams("pink", "Розовый", res.enemies_pink_png),
        new EnemyTypesParams("red", "Красный", res.enemies_red_png)
    ];

    /**
     * @param {string} code
     * @return {EnemyTypesParams}
     */
    result = function (code)
    {
        var i;
        for (i in all_enemy_types)
            if (all_enemy_types[i].code === code)
                return kg.utils.copyDataObject(all_enemy_types[i]);
        throw "Not found enemy params, code " + code;
    };

    return result;
}();
