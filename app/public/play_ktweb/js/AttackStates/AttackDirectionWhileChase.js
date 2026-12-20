kg.ctors.AttackDirectionWhileChase = function (direction, target)
{
    this._direction = kg.utils.getNormalized(direction);
    this._target = target;
};

kg.ctors.AttackDirectionWhileChase.prototype = Object.create(kg.ctors.AttackState.prototype);

kg.ctors.AttackDirectionWhileChase.prototype.check_input = function (mapActor)
{
    var point_type, obj, inputManager = kg.inputManager, main_screen = mapActor._main_screen,
        vec = kg.utils.getVector, pmul = kg.utils.mulPoint, psum = kg.utils.summPoints,
        norm = kg.utils.getNormalized;

    if (inputManager.is_mouse_right_key())
    {
        this._direction = norm(vec(
            mapActor.getPosition(),
            psum(inputManager.get_mouse_pos(), pmul(main_screen.getLayersPos(), -1))
        ));

        if (inputManager.is_ctrl_play_rules() || inputManager.check_NAPR_play_rules().is_true())
        {
            obj = new kg.ctors.AttackDirection(this._direction);
            mapActor.replace_attack_state(obj);
        }
        else if (inputManager.is_mouse_left_key_play_rules())
        {
            point_type = main_screen.getPointType(inputManager.get_mouse_pos());

            if (point_type === "ENEMY")
            {
                this._target = main_screen.getLastFoundEnemy();
            }
            else if (point_type === "NOT_ACCESSIBLE" || point_type === "ACCESSIBLE" || point_type === "OBJECT")
            {
                obj = new kg.ctors.AttackDirection(this._direction);
                mapActor.replace_attack_state(obj);
            }
        }
    }
    else {
        obj = new kg.ctors.AttackObject(this._target);
        mapActor.replace_attack_state(obj);
    }
};

kg.ctors.AttackDirectionWhileChase.prototype.actions = function (dt, mapActor)
{
    mapActor.set_rotate_angle(kg.utils.get_angle_of_vector(this._direction));
    mapActor._current_weapon.start_attack(mapActor);
};

kg.ctors.AttackDirectionWhileChase.prototype.on_target_dead = function (mapActor)
{
    mapActor.replace_attack_state(new kg.ctors.AttackDirection(this._direction));
};
