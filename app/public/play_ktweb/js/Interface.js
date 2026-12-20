kg.ctors.Interface = function (layer, character)
{
    var csize, pb_sp, mb_sp, pustol_bullets_count, mashine_bullets_count, pbc, mbc,
        hp_line_pos, hp_label, sp, current_hp, max_hp, gl, vh, gau, char_cp, animation,
        back_size, back_pos, vline_x, cwb1, cwb2, Label_params, cwl, splus, aplus,
        psum = kg.utils.summPoints;

    this._layer = layer;
    this._character = character;

    csize = layer.getContentSize();

    pb_sp = new cc.Sprite(res.objects_pistol_bullet_png);
    pb_sp.setPosition(csize.width - 100, csize.height - 30);
    pb_sp.setAnchorPoint(1, 0.5);
    layer.addChild(pb_sp, 0);

    mb_sp = new cc.Sprite(res.objects_machine_bullet_png);
    mb_sp.setPosition(csize.width - 100, csize.height - 80);
    mb_sp.setAnchorPoint(1, 0.5);
    layer.addChild(mb_sp, 0);

    pustol_bullets_count = character.get_bullets_count("pistol_bullet");
    this._p_bullets_count = pbc = new cc.LabelTTF(pustol_bullets_count + "", "Arial", 30);
    pbc.setAnchorPoint(0, 0.6); /* В лабелах якорную точку нужно ставить выше на 0.1, вероятно работа со шрифтом идет по другому, чем в C++. */
    pbc.setPosition(csize.width - 85, csize.height - 30);
    layer.addChild(pbc, 0);

    mashine_bullets_count = character.get_bullets_count("machine_bullet");
    this._m_bullets_count = mbc = new cc.LabelTTF(mashine_bullets_count + "", "Arial", 30);
    mbc.setAnchorPoint(0, 0.6);
    mbc.setPosition(csize.width - 85, csize.height - 80);
    layer.addChild(mbc, 0);

    hp_line_pos = cc.p(60, csize.height - 20);

    hp_label = new cc.LabelTTF("HP", "Arial", 30);
    hp_label.setAnchorPoint(1, 0.6);
    hp_label.setPosition(hp_line_pos.x - 10, hp_line_pos.y);
    layer.addChild(hp_label, 0);

    sp = new cc.Sprite(res.red_pixel_png);
    sp.setScaleX(this._hp_line_scale);
    sp.setScaleY(10);
    sp.setAnchorPoint(0, 0.5);
    sp.setPosition(hp_line_pos);
    layer.addChild(sp, 0);

    current_hp = character.get_current_hp();
    max_hp = character.get_max_hp();

    this._green_line = gl = new cc.Sprite(res.green_pixel_png);
    gl.setScaleX(this._hp_line_scale * (current_hp / max_hp));
    gl.setScaleY(10);
    gl.setAnchorPoint(0, 0.5);
    gl.setPosition(hp_line_pos);
    layer.addChild(gl, 1);

    this._values_hp = vh = new cc.LabelTTF(current_hp + " / " + max_hp, "Arial", 30);
    vh.setAnchorPoint(0, 0.6);
    vh.setPosition(hp_line_pos.x + this._hp_line_scale + 10, hp_line_pos.y);
    layer.addChild(vh, 0);

    this._green_arrow_up = gau = new cc.Sprite(res.level_up_0_png);
    gau.setAnchorPoint(0, 0.5);
    gau.setPosition(psum(vh.getPosition(), cc.p(vh.getContentSize().width + 15, 1)));
    layer.addChild(gau, 0);

    char_cp = character.get_free_cp();
    if (char_cp > 0)
    {
        animation = kg.utils.create_animation_from_params(kg.anim_templ.level_up, 2, 0.5, false);
        gau.runAction(cc.repeatForever(cc.animate(animation)));
    }
    else {
        gau.setVisible(false);
    }

    back_size = cc.size(400, 200);
    back_pos = cc.p(150, csize.height - 50);
    vline_x = back_pos.x + back_size.width * 0.5;

    this._char_window_background1 = cwb1 = new cc.Sprite(res.white_pixel_png);
    cwb1.setScaleX(back_size.width);
    cwb1.setScaleY(back_size.height);
    cwb1.setAnchorPoint(0, 1);
    cwb1.setPosition(back_pos);
    layer.addChild(cwb1, 0);

    this._char_window_background2 = cwb2 = new cc.Sprite(res.gray_pixel_png);
    cwb2.setScaleX(back_size.width - 6);
    cwb2.setScaleY(back_size.height - 6);
    cwb2.setAnchorPoint(0, 1);
    cwb2.setPosition(psum(back_pos, cc.p(3, -3)));
    layer.addChild(cwb2, 1);

    this._char_window_labels = cwl = {};
    Label_params = function (prop_name, text, font_size, anchor_point, position)
    {
        this.prop_name = prop_name;
        this.text = text;
        this.font_size = font_size;
        this.anchor_point = anchor_point;
        this.position = position;
    };
    [
        new Label_params("title", "Персонаж", 26, cc.p(0.5, 0), psum(back_pos, cc.p(back_size.width / 2, -35))),
        new Label_params("level_title", "Уровень:", 24, cc.p(1, 0.6), cc.p(vline_x, back_pos.y - 55)),
        new Label_params("level_value", character.get_level() + "", 24, cc.p(0, 0.6), cc.p(vline_x + 12, back_pos.y - 55)),
        new Label_params("strength_title", "Сила:", 24, cc.p(1, 0.6), cc.p(vline_x, back_pos.y - 90)),
        new Label_params("strength_value", character.get_strength() + "", 24, cc.p(0, 0.6), cc.p(vline_x + 12, back_pos.y - 90)),
        new Label_params("accuracy_title", "Точность:", 24, cc.p(1, 0.6), cc.p(vline_x, back_pos.y - 113)),
        new Label_params("accuracy_value", character.get_accuracy() + "", 24, cc.p(0, 0.6), cc.p(vline_x + 12, back_pos.y - 113)),
        new Label_params("cp_title", "Осталось CP:", 24, cc.p(1, 0.6), cc.p(vline_x + 30, back_pos.y - 145)),
        new Label_params("cp_value", character.get_free_cp() + "", 24, cc.p(0, 0.6), cc.p(vline_x + 42, back_pos.y - 145)),
        new Label_params("weapon_title", "Текущее оружие:", 24, cc.p(1, 0.57), cc.p(vline_x, back_pos.y - 180)),
        new Label_params("weapon_value", character._current_weapon._name_for_user, 24, cc.p(0, 0.57), cc.p(vline_x + 12, back_pos.y - 180))
    ].forEach(function (data)
    {
        var obj;
        cwl[data.prop_name] = obj = new cc.LabelTTF(data.text, "Arial", data.font_size);
        obj.setAnchorPoint(data.anchor_point);
        obj.setPosition(data.position);
        layer.addChild(obj, 2);
    });

    this._strength_plus = splus = new cc.Sprite(res.green_plus_png);
    splus.setAnchorPoint(0, 0.5);
    splus.setPosition(vline_x + 37, back_pos.y - 89);
    layer.addChild(splus, 2);

    this._accuracy_plus = aplus = new cc.Sprite(res.green_plus_png);
    aplus.setAnchorPoint(0, 0.5);
    aplus.setPosition(vline_x + 37, back_pos.y - 112);
    layer.addChild(aplus, 2);

    this.hide_char_window();

    this._initialized = true;
};

kg.ctors.Interface.prototype = {

    _layer : null,
    _character : null,
    _initialized : false,
    _p_bullets_count : null,
    _m_bullets_count : null,
    _green_line : null,
    _hp_line_scale : 200,
    _values_hp : null,
    _green_arrow_up : null,

    _char_window_is_visible : false,
    _char_window_background1 : null,
    _char_window_background2 : null,
    _char_window_labels : null,
    _strength_plus : null,
    _accuracy_plus : null,

    show_char_window : function ()
    {
        var i;
        this._char_window_is_visible = true;
        this._char_window_background1.setVisible(true);
        this._char_window_background2.setVisible(true);
        for (i in this._char_window_labels) this._char_window_labels[i].setVisible(true);
        this.update();
    },

    hide_char_window : function ()
    {
        var i;
        this._char_window_is_visible = false;
        this._char_window_background1.setVisible(false);
        this._char_window_background2.setVisible(false);
        for (i in this._char_window_labels) this._char_window_labels[i].setVisible(false);
        this._strength_plus.setVisible(false);
        this._accuracy_plus.setVisible(false);
    },

    is_char_window_visible : function ()
    {
        return this._char_window_is_visible;
    },

    on_mouse_click : function (point)
    {
        var contains = kg.utils.isRectContainsPoint;
        if (
            this._char_window_is_visible
            && this._strength_plus.isVisible()
            && this._accuracy_plus.isVisible()
        ) {
            if (contains(this._strength_plus.getBoundingBox(), point))
            {
                this._character.add_one_strength();
                this.update();
            }
            else if (contains(this._accuracy_plus.getBoundingBox(), point))
            {
                this._character.add_one_accuracy();
                this.update();
            }
        }
    },

    update : function ()
    {
        var current_hp, max_hp, char_cp, character = this._character,
            gau = this._green_arrow_up, cwl = this._char_window_labels;

        current_hp = character.get_current_hp();
        max_hp = character.get_max_hp();
        char_cp = character.get_free_cp();

        this._p_bullets_count.setString(character.get_bullets_count("pistol_bullet") + "");
        this._m_bullets_count.setString(character.get_bullets_count("machine_bullet") + "");

        this._green_line.setScaleX(this._hp_line_scale * (current_hp / max_hp));
        this._values_hp.setString(current_hp + " / " + max_hp);

        if (char_cp > 0 && !gau.isVisible())
        {
            gau.setVisible(true);
            gau.resume();
        }
        else if (char_cp == 0 && gau.isVisible())
        {
            gau.pause();
            gau.setVisible(false);
        }

        if (this._char_window_is_visible)
        {
            cwl["level_value"].setString(character.get_level());
            cwl["strength_value"].setString(character.get_strength());
            cwl["accuracy_value"].setString(character.get_accuracy());
            cwl["cp_value"].setString(char_cp);
            cwl["weapon_value"].setString(character._current_weapon._name_for_user);

            this._strength_plus.setVisible(char_cp > 0);
            this._accuracy_plus.setVisible(char_cp > 0);
        }
    }
};
