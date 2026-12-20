kg.ctors.StandStill = function () {};

kg.ctors.StandStill.prototype = Object.create(kg.ctors.MoveState.prototype);

kg.ctors.StandStill.prototype.check_input = function (mapActor)
{
    var obj, map_obj, target, point, point_type, napr, pmul = kg.utils.mulPoint, psum = kg.utils.summPoints;

    if (kg.inputManager.is_mouse_left_key_play_rules())
    {
        point = kg.inputManager.get_mouse_pos();
        point_type = mapActor._main_screen.getPointType(point);

        if (point_type === "ACCESSIBLE")
        {
            point = psum(point, pmul(mapActor._main_screen.getLayersPos(), -1));
            obj = new kg.ctors.MoveToPoint(point.x, point.y);
            mapActor.replace_move_state(obj);
        }
        else if (point_type === "OBJECT")
        {
            map_obj = mapActor._main_screen.getLastFoundMapObject();
            if (map_obj) /* по идее всегда не nullptr */
            {
                /* Объекты MapObject не вращаются. */
                point = psum(map_obj.getBoundingBox(), map_obj.getAnchorPointInPoints());
                obj = new kg.ctors.MoveToPoint(point.x, point.y);
                mapActor.replace_move_state(obj);
            }
        }
        else if (point_type === "ENEMY")
        {
            target = mapActor._main_screen.getLastFoundEnemy();
            obj = new kg.ctors.MoveChase(target);
            mapActor.replace_move_state(obj);
        }
    }
    else {
        napr = kg.inputManager.check_NAPR_play_rules();
        if (napr.is_true())
        {
            obj = new kg.ctors.MoveToVector(napr.get_direction());
            mapActor.replace_move_state(obj);
        }
    }
};

kg.ctors.StandStill.prototype.update_character = function (dt, mapActor) {};