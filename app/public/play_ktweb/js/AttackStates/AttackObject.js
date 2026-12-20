kg.ctors.AttackObject = function (target)
{
    if (!target) return new kg.ctors.NoAttack();
    this._target = target;
};

kg.ctors.AttackObject.prototype = Object.create(kg.ctors.AttackState.prototype);

kg.ctors.AttackObject.prototype.check_input = function (mapActor)
{
    var point_type, obj, inputManager = kg.inputManager, main_screen = mapActor._main_screen,
        vec = kg.utils.getVector, pmul = kg.utils.mulPoint, psum = kg.utils.summPoints;

    if (inputManager.is_mouse_right_key())
    {
        obj = new kg.ctors.AttackDirectionWhileChase(
            vec(
                mapActor.getPosition(),
                psum(inputManager.get_mouse_pos(), pmul(main_screen.getLayersPos(), -1))
            ),
            this._target
        );
        mapActor.replace_attack_state(obj);
    }
    else if (inputManager.is_ctrl_play_rules() || inputManager.check_NAPR_play_rules().is_true())
    {
        obj = new kg.ctors.NoAttack();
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
            obj = new kg.ctors.NoAttack();
            mapActor.replace_attack_state(obj);
        }
    }
};

kg.ctors.AttackObject.prototype.actions = function (dt, mapActor)
{
    var actor_pos = mapActor.getPosition(), target_pos = this._target.getPosition(),
        cw = mapActor._current_weapon, distance = kg.utils.getDistance,
        get_angle = kg.utils.get_angle_of_vector, vec = kg.utils.getVector;

    if (distance(actor_pos, target_pos) < cw._radius + 50)
    {
        mapActor.set_rotate_angle(get_angle(vec(actor_pos, target_pos)));
        cw.start_attack(mapActor);
    }
    else {
        cw.stop_attack();
    }
};

kg.ctors.AttackObject.prototype.on_target_dead = function (mapActor)
{
    mapActor.replace_attack_state(new kg.ctors.NoAttack());
};
