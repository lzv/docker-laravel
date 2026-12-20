kg.ctors.MoveChase = function (target)
{
    if (!target) return new kg.ctors.StandStill();
    this._target = target;
};

kg.ctors.MoveChase.prototype = Object.create(kg.ctors.MoveState.prototype);

kg.ctors.MoveChase.prototype.check_input = function (mapActor)
{
    var en, obj, map_obj, point, point_type, napr,
        pmul = kg.utils.mulPoint, psum = kg.utils.summPoints,
        inputManager = kg.inputManager, main_screen = mapActor._main_screen;

    if (inputManager.is_mouse_left_key_play_rules())
    {
        point = inputManager.get_mouse_pos();
        point_type = main_screen.getPointType(point);

        if (point_type === "ACCESSIBLE" || point_type === "OBJECT")
        {
            point = psum(point, pmul(main_screen.getLayersPos(), -1));
            if (point_type === "OBJECT")
            {
                map_obj = main_screen.getLastFoundMapObject();
                if (map_obj) point = psum(map_obj.getBoundingBox(), map_obj.getAnchorPointInPoints());
            }
            obj = new kg.ctors.MoveToPoint(point.x, point.y);
            mapActor.replace_move_state(obj);
        }
        else if (point_type === "ENEMY")
        {
            en = main_screen.getLastFoundEnemy();
            if (en) this._target = en;
        }
        else if (point_type === "NOT_ACCESSIBLE")
        {
            obj = new kg.ctors.StandStill();
            mapActor.replace_move_state(obj);
        }
    }
    else if (inputManager.is_ctrl_play_rules())
    {
        obj = new kg.ctors.StandStill();
        mapActor.replace_move_state(obj);
    }
    else {
        napr = inputManager.check_NAPR_play_rules();
        if (napr.is_true())
        {
            obj = new kg.ctors.MoveToVector(napr.get_direction());
            mapActor.replace_move_state(obj);
        }
    }
};

kg.ctors.MoveChase.prototype.update_character = function (dt, mapActor)
{
    var target_point, prev_position, new_position, direction, vec = kg.utils.getVector,
        pmul = kg.utils.mulPoint, psum = kg.utils.summPoints, norm = kg.utils.getNormalized;

    target_point = this._target.getPosition();
    prev_position = mapActor.getPosition();
    direction = norm(vec(prev_position, target_point));
    new_position = psum(prev_position, pmul(direction, dt * mapActor._base_speed));
    mapActor.setPosition(new_position);

    if (mapActor._main_screen.isIntersectMapActorWithMoveObstructions(mapActor))
        mapActor.setPosition(prev_position);
    else
        mapActor.set_position(new_position);
};

kg.ctors.MoveChase.prototype.on_target_dead = function (mapActor)
{
    mapActor.replace_move_state(new kg.ctors.StandStill());
};
