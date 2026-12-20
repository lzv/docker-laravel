kg.ctors.MouseAndKeyMenu = cc.Node.extend(
{
    defaultPadding : 5,

    mouseListener : null,
    keyboardListener : null,

    current_aligment : "N", /* V - VERTICALLY, H - HORIZONTALLY, N - NONE. */
    selected_index : -1,

    need_green_check : false,
    always_selected_mode : false,

    ctor : function (need_green_check, always_selected_mode)
    {
        cc.Node.prototype.ctor.call(this);
        this.need_green_check = !!need_green_check;
        this.always_selected_mode = (always_selected_mode === undefined ? true : !!always_selected_mode);

        this.mouseListener = cc.EventListener.create(
        {
            event : cc.EventListener.MOUSE,
            onMouseMove : this.onMouseMove.bind(this),
            onMouseDown : this.onMouseDown.bind(this)
        });
        this.keyboardListener = cc.EventListener.create(
        {
            event : cc.EventListener.KEYBOARD,
            onKeyPressed : this.onKeyPressed.bind(this)
        });
    },

    alignItemsVertically : function ()
    {
        this.alignItemsVerticallyWithPadding(this.defaultPadding);
    },

    alignItemsVerticallyWithPadding : function (padding)
    {
        this.current_aligment = "V";

        var i, x, y, len, child, height = -padding, max_width = 0, locChildren = this._children;

        if (locChildren && locChildren.length > 0)
        {
            len = locChildren.length;

            for (i = 0; i < len; i++)
            {
                child = locChildren[i];
                height += child.height + padding;
                if (max_width < child.width) max_width = child.width;
            }

            x = max_width / 2;
            y = height;

            for (i = 0; i < len; i++)
            {
                child = locChildren[i];
                child.setPosition(x, y - child.height / 2);
                child.setAnchorPoint(0.5, 0.5);
                y -= child.height + padding;
            }

            this.setContentSize(max_width, height);
            if (this.always_selected_mode) this.set_selected_to_first_enabled();
        }
    },

    alignItemsHorizontally : function ()
    {
        this.alignItemsHorizontallyWithPadding(this.defaultPadding);
    },

    alignItemsHorizontallyWithPadding : function (padding)
    {
        this.current_aligment = "H";

        var i, len, x, y, child, width = -padding, max_height = 0, locChildren = this._children;

        if (locChildren && locChildren.length > 0)
        {
            len = locChildren.length;

            for (i = 0; i < len; ++i)
            {
                child = locChildren[i];
                width += child.width + padding;
                if (max_height < child.height) max_height = child.height;
            }

            x = 0;
            y = max_height / 2;

            for (i = 0; i < len; ++i)
            {
                child = locChildren[i];
                child.setPosition(x + child.width / 2, y);
                child.setAnchorPoint(0.5, 0.5);
                x += child.width + padding;
            }

            this.setContentSize(width, max_height);
            if (this.always_selected_mode) this.set_selected_to_first_enabled();
        }
    },

    set_selected_to_first_enabled : function ()
    {
        this.selected_index = -1;
        var i, child, len, locChildren = this._children;

        if (locChildren && locChildren.length > 0)
            for (i = 0, len = locChildren.length; i < len; ++i)
            {
                child = locChildren[i];
                if (child.isEnabled())
                {
                    this.selected_index = i;
                    child.selected();
                    break;
                }
            }
    },

    // Вызываются с глобального объекта, не с this!
    // Можно использовать event.getCurrentTarget() для получения объекта. Или bind().
    onMouseMove : function (event)
    {
        var item_under_mouse = this.get_index_item_under_mouse(event.getLocationX(), event.getLocationY());

        if (this.always_selected_mode)
        {
            if (item_under_mouse >= 0 && item_under_mouse != this.selected_index)
            {
                if (this.selected_index >= 0) this._children[this.selected_index].unselected();
                this.selected_index = item_under_mouse;
                this._children[item_under_mouse].selected();
            }
        }
        else {
            if (item_under_mouse != this.selected_index)
            {
                if (this.selected_index >= 0)
                {
                    this._children[this.selected_index].unselected();
                    this.selected_index = -1;
                }
                if (item_under_mouse >= 0)
                {
                    this.selected_index = item_under_mouse;
                    this._children[item_under_mouse].selected();
                }
            }
        }
    },

    // Вызываются с глобального объекта, не с this!
    // Можно использовать event.getCurrentTarget() для получения объекта. Или bind().
    onMouseDown : function (event)
    {
        var child, item_under_mouse = this.get_index_item_under_mouse(event.getLocationX(), event.getLocationY());

        if (item_under_mouse >= 0)
        {
            child = this._children[item_under_mouse];
            if (child)
            {
                this.add_green_check(child);
                this.runAction(cc.sequence(
                    cc.delayTime(0.001),
                    cc.callFunc(function(){child.activate();})
                ));
            }
        }
    },

    // Вызываются с глобального объекта, не с this!
    // Можно использовать event.getCurrentTarget() для получения объекта. Или bind().
    onKeyPressed : function (keyCode, event)
    {
        var child;

        if (this.always_selected_mode && this.selected_index >= 0)
        {
            if (keyCode == kg.keys_codes["ENTER"])
            {
                child = this._children[this.selected_index];
                if (child)
                {
                    this.add_green_check(child);
                    this.runAction(cc.sequence(
                        cc.delayTime(0.001), /* что бы галочки успели нарисоваться */
                        cc.callFunc(function(){child.activate();})
                    ));
                }
            }
            else if (this.current_aligment == "V"
                    && (keyCode == kg.keys_codes["UP_ARROW"] || keyCode == kg.keys_codes["DOWN_ARROW"])
            ){
                if (keyCode == kg.keys_codes["DOWN_ARROW"]) this.select_next();
                else this.select_prev();
            }
            else if (this.current_aligment == "H"
                && (keyCode == kg.keys_codes["LEFT_ARROW"] || keyCode == kg.keys_codes["RIGHT_ARROW"])
            ){
                if (keyCode == kg.keys_codes["RIGHT_ARROW"]) this.select_next();
                else this.select_prev();
            }
        }
    },

    select_next : function ()
    {
        var i, result = -1, children_count, child;

        if (this._children && this.selected_index >= 0)
        {
            children_count = this._children.length;
            for (i = this.selected_index + 1; i < children_count; ++i)
            {
                child = this._children[i];
                if (child && child.isEnabled())
                {
                    result = i;
                    child.selected();
                    break;
                }
            }
            if (result < 0)
                for (i = 0; i < this.selected_index; ++i)
                {
                    child = this._children[i];
                    if (child && child.isEnabled())
                    {
                        result = i;
                        child.selected();
                        break;
                    }
                }
            if (result >= 0)
            {
                child = this._children[this.selected_index];
                if (child) child.unselected();
                this.selected_index = result;
            }
        }
    },

    select_prev : function ()
    {
        var i, result = -1, child;

        if (this._children && this.selected_index >= 0)
        {
            for (i = this.selected_index - 1; i >= 0; --i)
            {
                child = this._children[i];
                if (child && child.isEnabled())
                {
                    result = i;
                    child.selected();
                    break;
                }
            }
            if (result < 0)
                for (i = this._children.length - 1; i > this.selected_index; --i)
                {
                    child = this._children[i];
                    if (child && child.isEnabled())
                    {
                        result = i;
                        child.selected();
                        break;
                    }
                }
            if (result >= 0)
            {
                child = this._children[this.selected_index];
                if (child) child.unselected();
                this.selected_index = result;
            }
        }
    },

    add_green_check : function (child)
    {
        var csize, sp;

        if (this.need_green_check)
        {
            csize = child.getContentSize();

            sp = new cc.Sprite(res.green_check_png);
            sp.setAnchorPoint(1, 0.5);
            sp.setPosition(-10, csize.height / 2);
            child.addChild(sp);

            sp = new cc.Sprite(res.green_check_png);
            sp.setAnchorPoint(0, 0.5);
            sp.setPosition(csize.width + 10, csize.height / 2);
            child.addChild(sp);
        }
    },

    get_index_item_under_mouse : function (absolute_x, absolute_y)
    {
        var i, bb, len, local_coords, locChildren = this._children;

        if (locChildren && locChildren.length > 0)
        {
            len = locChildren.length;
            local_coords = this.convertToNodeSpace(cc.p(absolute_x, absolute_y));

            // Сначала проверим выбранный пункт, так как он увеличен в размерах и может частично перекрыть соседние.
            if (this.selected_index >= 0)
            {
                bb = locChildren[this.selected_index].getBoundingBox();
                if (cc.rectContainsPoint(bb, local_coords)) return this.selected_index;
            }

            // Теперь проверяем остальные.
            for (i = 0; i < len; ++i)
                if (i != this.selected_index && locChildren[i].isEnabled())
                {
                    bb = locChildren[i].getBoundingBox();
                    if (cc.rectContainsPoint(bb, local_coords)) return i;
                }
        }

        return -1;
    },

    onEnter: function ()
    {
        if (!this.mouseListener._isRegistered()) cc.eventManager.addListener(this.mouseListener, this);
        if (!this.keyboardListener._isRegistered()) cc.eventManager.addListener(this.keyboardListener, this);
        cc.Node.prototype.onEnter.call(this);
    },

    addChild : function (child, zOrder, tag)
    {
        if (!(child instanceof cc.MenuItem))
            throw "kg.ctors.MouseAndKeyMenu.addChild() : Menu only supports MenuItem objects as children";
        cc.Node.prototype.addChild.call(this, child, zOrder, tag);
    }
});