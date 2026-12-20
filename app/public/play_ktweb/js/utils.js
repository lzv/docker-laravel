/**
 * Возвращает, является ли obj массивом.
 * @param {*} obj
 * @return {boolean}
 */
kg.utils.isArray = function (obj)
{
    return Object.prototype.toString.call(obj) == '[object Array]';
};

// --------------------------------------------------------------------------------

/**
 * Возвращает, является ли obj числом.
 * @param {*} obj
 * @return {boolean}
 */
kg.utils.isNumber = function (obj)
{
    return (typeof obj == 'number') || (Object.prototype.toString.call(obj) == '[object Number]');
};

// --------------------------------------------------------------------------------

/**
 * Возвращает, является ли obj строкой или объектом строки.
 * @param {*} obj
 * @return {boolean}
 */
kg.utils.isString = function (obj)
{
    return typeof obj == 'string' || Object.prototype.toString.call(obj) == '[object String]';
};

// --------------------------------------------------------------------------------

/**
 * Возвращает, является ли obj объектом изображения HTML.
 * @param {*} obj
 * @return {boolean}
 */
kg.utils.isHTMLImage = function (obj)
{
    return Object.prototype.toString.call(obj) == "[object HTMLImageElement]";
};

// --------------------------------------------------------------------------------

/**
 * Возвращает новый объект, содержащий такие же свойства с теми же данными.
 * Копирование происходит рекурсивно. Массивы копируются в массивы, объекты в объекты.
 * Копируются собственные и унаследованные свойства, но только перечислимые.
 * Поддерживаются только объекты, у которых typeof obj == "object" (созданные пользовательским кодом).
 * Копируются только данные, на функции делается ссылка.
 *
 * @param {Object} obj
 */
kg.utils.copyDataObject = function (obj)
{
    var i, result, type = typeof obj;

    if (type == "object" && obj)
    {
        result = (kg.utils.isArray(obj) ? [] : {});
        for (i in obj) result[i] = kg.utils.copyDataObject(obj[i]);
        return result;
    }
    else if (type == "object" && !obj)
    {
        return null;
    }
    else {
        /* type == "function" и остальные типы */
        return obj;
    }
};

// --------------------------------------------------------------------------------

/**
 * Если массив resArray пустой, или укзанные файлы уже загружены, то осуществляется
 * прямой запуск сцены. Иначе выполняется предзагрузка ресурсов и после этого - запуск сцены.
 * Если нужно перейти на экран загрузки с эффектом перехода, используется параметр effect.
 * Если массив resArray пуст, параметр effect не действует.
 * Переход на саму новую сцену (с экрана загрузки или с текущей сцены) может быть заложен
 * в параметре SceneCtor, и поэтому здесь не обрабатывается.
 *
 * @param {Array} resArray - массив имен файлов для предварительной загрузки
 * @param {Function} SceneCtor - конструктор сцены, которая должна быть запущена
 * @param {Function|undefined} effect - функция, принимающая один параметр - объект сцены, и возвращающая
 * объект сцены-перехода.
 */
kg.utils.preloadAndRun = function (resArray, SceneCtor, effect)
{
    var i, all_loaded = true;

    if (resArray.length > 0)
    {
        for (i in resArray)
            if (!cc.loader.cache[resArray[i]])
            {
                all_loaded = false;
                break;
            }
        if (all_loaded)
        {
            cc.director.runScene(new SceneCtor());
        }
        else {
            if(!cc.loaderScene)
            {
                cc.loaderScene = new cc.LoaderScene();
                cc.loaderScene.init();
            }
            cc.loaderScene.initWithResources(resArray, function () {
                cc.director.runScene(new SceneCtor());
            });
            if (effect) cc.director.runScene(effect(cc.loaderScene));
            else cc.director.runScene(cc.loaderScene);
        }
    }
    else {
        cc.director.runScene(new SceneCtor());
    }
};

// --------------------------------------------------------------------------------

/**
 * @param {string} fname_template       - шаблон полного имени файлов анимации. Номер кадра: #NUM#.
 * @param {int} frames_count            - количество файлов-картинок в анимации.
 * @param {float} delay_per_unit        - задержка между двумя кадрами в секундах.
 * @param {boolean} restore_orig_frame  - восстанавливать ли оригинальную картинку после анимации.
 * @param {int} start_num_from          - подставлять номера в шаблон, начиная с этого номера.
 * @param {int} first_frame_anim        - сдвинуть (циклически) начало анимации на этот номер файла.
 * @return {cc.Animation}
 */
kg.utils.create_animation_from_params = function (
    fname_template, frames_count, delay_per_unit, restore_orig_frame, start_num_from, first_frame_anim
) {
    if (restore_orig_frame === undefined) restore_orig_frame = true;
    if (start_num_from === undefined) start_num_from = 0;
    if (first_frame_anim === undefined) first_frame_anim = 0;

    var i, result = new cc.Animation(), end_number = start_num_from + frames_count;

    if (first_frame_anim < start_num_from || first_frame_anim >= end_number)
        first_frame_anim = start_num_from;

    for (i = first_frame_anim; i < end_number; ++i)
        result.addSpriteFrameWithFile(fname_template.replace("#NUM#", i));
    for (i = start_num_from; i < first_frame_anim; ++i)
        result.addSpriteFrameWithFile(fname_template.replace("#NUM#", i));

    result.setDelayPerUnit(delay_per_unit);
    result.setRestoreOriginalFrame(restore_orig_frame);

    return result;
};

// --------------------------------------------------------------------------------

/**
 * @param {kg.ctors.AnimationParams} obj
 * @return {cc.Animation | null}
 */
kg.utils.create_animation_from_obj = function (obj)
{
    if (obj.is_valid())
        return kg.utils.create_animation_from_params(
            obj.fname_template, obj.frames_count, obj.delay_per_unit,
            obj.restore_orig_frame, obj.start_num_from, obj.first_frame_anim
        );
    else
        return null;
};

// --------------------------------------------------------------------------------

/**
 * Получаем данные о пикселях через одно место (canvas).
 * Во всем интернете не нашел, как получить пиксели напрямую с объекта Image.
 * @param {kg.ctors.BoolBitMap} bit_map - не инициализированный объект.
 * @param {string} image_file_name      - полный путь к картинке, уже должна быть загружена в cc.loader.
 */
kg.utils.init_bool_bit_map_from_image = function (bit_map, image_file_name)
{
    var img, width, height, canvas, context, data, bool_arr = [], count, i, x, y;

    img = cc.loader.getRes(image_file_name);
    if (!img) throw "init_bool_bit_map_from_image - image not loaded";
    if (!kg.utils.isHTMLImage(img)) throw "init_bool_bit_map_from_image - file is not an image";

    width = img.width;
    height = img.height;
    count = width * height;

    canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    context = canvas.getContext('2d');
    context.drawImage(img, 0, 0, width, height);
    data = context.getImageData(0, 0, width, height).data;
    if (data.length != count * 4) throw "init_bool_bit_map_from_image - error of data size";

    // Пиксели в data идут с левого верхнего угла, слева направо, затем строчка ниже, и т.д. до конца.
    // Координаты в битовой карте [x][y] с левого нижнего угла. Смещение y * width + x.
    // На каждый пиксел 4 байта данных с альфа-каналом.
    // В битовой карте false будет обозначать свободное место, а true - занятое.

    for (i = 0; i < count; ++i) bool_arr.push(false);

    for (x = 0; x < width; ++x)
        for (y = 0; y < height; ++y)
            bool_arr[y * width + x] = (data[(width * (height - y - 1) + x) * 4 + 3] != 0);

    bit_map._width = width;
    bit_map._height = height;
    bit_map._p = bool_arr;
};

// --------------------------------------------------------------------------------

/**
 * Координаты точек должны быть в одной системе отсчета
 * (соответствующие ноды должны принадлежать одному и тому же родителю).
 * @param {cc.Point} left_bottom_point_1
 * @param {kg.ctors.BoolBitMap} bit_map_1
 * @param {cc.Point} left_bottom_point_2
 * @param {kg.ctors.BoolBitMap} bit_map_2
 * @return {boolean}
 */
kg.utils.is_intersect_two_bitmaps = function (left_bottom_point_1, bit_map_1, left_bottom_point_2, bit_map_2)
{
    var int_bb_1, int_bb_2, intersect_rect, dx1, dy1, dx2, dy2, w, h, x, y;

    if (bit_map_1.is_init() && bit_map_2.is_init())
    {
        int_bb_1  = new kg.ctors.IntRect(
            left_bottom_point_1.x + 0.5,
            left_bottom_point_1.y + 0.5,
            bit_map_1._width,
            bit_map_1._height
        );
        int_bb_2 = new kg.ctors.IntRect(
            left_bottom_point_2.x + 0.5,
            left_bottom_point_2.y + 0.5,
            bit_map_2._width,
            bit_map_2._height
        );
        intersect_rect = int_bb_1.getIntersectWithRect(int_bb_2);

        if (!intersect_rect.isZeroArea())
        {
            dx1 = intersect_rect.x - int_bb_1.x;
            dy1 = intersect_rect.y - int_bb_1.y;
            dx2 = intersect_rect.x - int_bb_2.x;
            dy2 = intersect_rect.y - int_bb_2.y;

            w = intersect_rect.width;
            h = intersect_rect.height;
            for (x = 0; x < w; ++x)
                for (y = 0; y < h; ++y)
                    if (bit_map_1.at(dx1 + x, dy1 + y) && bit_map_2.at(dx2 + x, dy2 + y))
                        return true;
        }
    }

    return false;
};

// --------------------------------------------------------------------------------

/**
 * @param {cc.Point} left_bottom_map_point
 * @param {kg.ctors.BoolBitMap} bit_map
 * @param {cc.Rect} rect
 * @return {boolean}
 */
kg.utils.is_intersect_bitmap_and_rect = function (left_bottom_map_point, bit_map, rect)
{
    var int_bb_1, int_bb_2, intersect_rect, dx, dy, w, h, x, y;

    if (bit_map.is_init() && rect.width > 0 && rect.height > 0)
    {
        int_bb_1 = new kg.ctors.IntRect(
            left_bottom_map_point.x + 0.5,
            left_bottom_map_point.y + 0.5,
            bit_map._width,
            bit_map._height
        );
        int_bb_2 = new kg.ctors.IntRect(
            rect.x + 0.5,
            rect.y + 0.5,
            rect.width,
            rect.height
        );
        intersect_rect = int_bb_1.getIntersectWithRect(int_bb_2);

        if (!intersect_rect.isZeroArea())
        {
            dx = intersect_rect.x - int_bb_1.x;
            dy = intersect_rect.y - int_bb_1.y;

            w = intersect_rect.width;
            h = intersect_rect.height;
            for (x = 0; x < w; ++x)
                for (y = 0; y < h; ++y)
                    if (bit_map.at(dx + x, dy + y))
                        return true;
        }
    }

    return false;
};

// --------------------------------------------------------------------------------

/**
 * @param {cc.Point} left_bottom_map_point
 * @param {kg.ctors.BoolBitMap} bit_map
 * @param {cc.Point} check_point
 * @return {boolean}
 */
kg.utils.is_intersect_bitmap_and_point = function (left_bottom_map_point, bit_map, check_point)
{
    var x, y;

    if (bit_map.is_init())
    {
        x = Math.floor(check_point.x - left_bottom_map_point.x + 0.5);
        y = Math.floor(check_point.y - left_bottom_map_point.y + 0.5);

        if (bit_map.is_inside(x, y))
            return bit_map.at(x, y);
    }

    return false;
};

// --------------------------------------------------------------------------------

/**
 * @param {cc.Rect} rect
 * @param {cc.Point} point
 */
kg.utils.isRectContainsPoint = function (rect, point)
{
    return (
        point.x >= rect.x && point.x <= (rect.x + rect.width)
        && point.y >= rect.y && point.y <= (rect.y + rect.height)
    );
};

// --------------------------------------------------------------------------------

/**
 * Возвращает нормализованный вектор (с длинной 1), если длинна исходного вектора не 0.
 * @param {Object} vec - объект с числовыми свойствами x и y.
 * @return {*}         - такой же объект, но с длинной вектора 1.
 */
kg.utils.getNormalized = function (vec)
{
    var x = vec.x, y = vec.y, l = x*x + y*y;
    if (l > 0)
    {
        l = 1 / Math.sqrt(l);
        return {x : x*l, y : y*l};
    }
    else {
        return {x : x, y : y};
    }
};

// --------------------------------------------------------------------------------

/**
 * Перевод радиан в градусы.
 * @param {float} rad_angle
 * @return {float}
 */
kg.utils.rad_to_degree = function (rad_angle)
{
    return rad_angle * (180 / 3.14159265);
};

// --------------------------------------------------------------------------------

/**
 * Перевод градусов в радианы.
 * @param {float} degree_angle
 * @return {float}
 */
kg.utils.degree_to_rad = function (degree_angle)
{
    return (degree_angle / 180) * 3.14159265;
};

// --------------------------------------------------------------------------------

/**
 * Находим угол, на который повернут вектор.
 * @param {Object} vec - объект с числовыми свойствами x и y.
 * @return {float}
 */
kg.utils.get_angle_of_vector = function (vec)
{
    vec = kg.utils.getNormalized(vec);
    var angle = kg.utils.rad_to_degree(Math.acos(vec.x));
    return (vec.y > 0 ? -angle : angle);
};

// --------------------------------------------------------------------------------

/**
 * @param {cc.Point} p1
 * @param {cc.Point} p2
 * @return {{x: *, y: *}}
 */
kg.utils.summPoints = function (p1, p2)
{
    return {x : p1.x + p2.x, y : p1.y + p2.y};
};

// --------------------------------------------------------------------------------

/**
 * @param {cc.Point} p
 * @param {number} k
 * @return {{x: number, y: number}}
 */
kg.utils.mulPoint = function (p, k)
{
    return {x : p.x * k, y : p.y * k};
};

// --------------------------------------------------------------------------------

/**
 * Получить вектор из начальной и конечной точек.
 * @param {cc.Point} begin
 * @param {cc.Point} end
 * @return {{x: number, y: number}}
 */
kg.utils.getVector = function (begin, end)
{
    return {x : end.x - begin.x, y : end.y - begin.y};
};

// --------------------------------------------------------------------------------

/**
 * Получить расстояние между двумя точками.
 * @param {cc.Point} p1
 * @param {cc.Point} p2
 * @return {number}
 */
kg.utils.getDistance = function (p1, p2)
{
    var vec = kg.utils.getVector(p1, p2);
    return Math.sqrt(vec.x * vec.x + vec.y * vec.y);
};