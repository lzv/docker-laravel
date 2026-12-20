/**
 * @param {float} x
 * @param {float} y
 * @constructor
 */
kg.ctors.MoveToPoint = function (x, y)
{
    this._x = x;
    this._y = y;
};

kg.ctors.MoveToPoint.prototype = Object.create(kg.ctors.MoveState.prototype);

kg.ctors.MoveToPoint.prototype.check_input = function (mapActor)
{
    var obj, map_obj, target, point, point_type, napr, pmul = kg.utils.mulPoint, psum = kg.utils.summPoints;

    if (kg.inputManager.is_mouse_left_key_play_rules())
    {
        point = kg.inputManager.get_mouse_pos();
        point_type = mapActor._main_screen.getPointType(point);

        if (point_type === "ACCESSIBLE" || point_type === "OBJECT")
        {
            point = psum(point, pmul(mapActor._main_screen.getLayersPos(), -1));
            if (point_type === "OBJECT")
            {
                map_obj = mapActor._main_screen.getLastFoundMapObject();
                if (map_obj) point = psum(map_obj.getBoundingBox(), map_obj.getAnchorPointInPoints());
            }
            this._x = point.x;
            this._y = point.y;
        }
        else if (point_type === "ENEMY")
        {
            target = mapActor._main_screen.getLastFoundEnemy();
            obj = new kg.ctors.MoveChase(target);
            mapActor.replace_move_state(obj);
        }
        else if (point_type === "NOT_ACCESSIBLE")
        {
            obj = new kg.ctors.StandStill();
            mapActor.replace_move_state(obj);
        }
    }
    else if (kg.inputManager.is_ctrl_play_rules())
    {
        obj = new kg.ctors.StandStill();
        mapActor.replace_move_state(obj);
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

kg.ctors.MoveToPoint.prototype.update_character = function (dt, mapActor)
{
    var direction, prev_position, new_position, lenght, need_stop, ptarget,
        pmul = kg.utils.mulPoint, psum = kg.utils.summPoints,
        norm = kg.utils.getNormalized, vec = kg.utils.getVector,
        get_angle = kg.utils.get_angle_of_vector, distance = kg.utils.getDistance;

    ptarget = cc.p(this._x, this._y);
    prev_position = mapActor.getPosition();
    lenght = dt * mapActor._base_speed;
    direction = norm(vec(prev_position, ptarget));
    need_stop = false;

    if (distance(prev_position, ptarget) <= lenght)
    {
        new_position = ptarget;
        need_stop = true;
    }
    else {
        new_position = psum(prev_position, pmul(direction, lenght));
    }

    mapActor.setPosition(new_position);

    if (mapActor._main_screen.isIntersectMapActorWithMoveObstructions(mapActor))
    {
        mapActor.setPosition(prev_position);
        mapActor.replace_move_state(new kg.ctors.StandStill());
    }
    else {
        mapActor.set_position(new_position);
        mapActor.set_rotate_angle(get_angle(direction));
        if (need_stop) mapActor.replace_move_state(new kg.ctors.StandStill());
    }
};
