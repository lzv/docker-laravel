kg.inputManager = function ()
{
    /**
     * Конструктор объекта NAPR
     * @param {boolean} left
     * @param {boolean} right
     * @param {boolean} up
     * @param {boolean} down
     * @constructor
     */
    var NAPR = function (left, right, up, down)
    {
        this.left = !!left;
        this.right = !!right;
        this.up = !!up;
        this.down = !!down;
    };

    NAPR.prototype = {

        /**
         * Возвращает, указано ли хотя бы одно направление.
         * @return {boolean}
         */
        is_true : function ()
        {
            return this.left || this.right || this.up || this.down;
        },

        /**
         * Возвращает нормализованный вектор направления или вектор (0, 0).
         * @return {cc.Point}
         */
        get_direction : function ()
        {
            var r = cc.p(0, 0);

            if (this.left) r.x -= 1;
            if (this.right) r.x += 1;
            if (this.up) r.y += 1;
            if (this.down) r.y -= 1;

            if (cc.pLength(r) > cc.POINT_EPSILON) r = cc.pNormalize(r);

            return r;
        }
    };

    /**
     * Конструктор inputManager
     * @constructor
     */
    function Ctor ()
    {
        this.set_false_values();
        this.set_callbacks_to_null();
    }

    Ctor.prototype = {

        // bool : привязан inputManager к ноде или нет.
        linked : false,

        // cc.Point : текущая позиция мыши.
        mouse_pos : cc.p(0, 0),

        /**
         * Сбрасывает все нажатия.
         * При первом вызове инициализирует свойства.
         */
        set_false_values : function ()
        {
            this.mouse_keys = {
                LEFT : false,
                RIGHT : false
            };

            this.keyboard_keys = {
                LEFT_ARROW : false,
                RIGHT_ARROW : false,
                UP_ARROW : false,
                DOWN_ARROW : false,
                S : false,
                W : false,
                D : false,
                A : false,
                CTRL : false
            };
        },

        /**
         * Сбрасывает все дополнительные функции обратного вызова.
         * При первом вызове инициализирует свойства.
         */
        set_callbacks_to_null : function ()
        {
            this.additional_callbacks = {
                mouseDown : null,
                mouseUp : null,
                mouseMove : null,
                keyPressed : null,
                keyReleased : null
            };
        },

        /**
         * Привязывает inputManager к ноде.
         * @param {cc.Node} node
         */
        link_with_node : function (node)
        {
            var self = this;

            if (!this.linked)
            {
                cc.eventManager.addListener(
                    {
                        event : cc.EventListener.MOUSE,

                        onMouseMove : function (event)
                        {
                            self.mouse_pos = event.getLocation();

                            if (self.additional_callbacks.mouseMove)
                                self.additional_callbacks.mouseMove(event);
                        },

                        onMouseDown : function (event)
                        {
                            var button = event.getButton();

                            if (button === cc.EventMouse.BUTTON_LEFT) self.mouse_keys.LEFT = true;
                            else if (button === cc.EventMouse.BUTTON_RIGHT) self.mouse_keys.RIGHT = true;

                            if (self.additional_callbacks.mouseDown)
                                self.additional_callbacks.mouseDown(event);
                        },

                        onMouseUp : function (event)
                        {
                            var button = event.getButton();

                            if (button === cc.EventMouse.BUTTON_LEFT) self.mouse_keys.LEFT = false;
                            else if (button === cc.EventMouse.BUTTON_RIGHT) self.mouse_keys.RIGHT = false;

                            if (self.additional_callbacks.mouseUp)
                                self.additional_callbacks.mouseUp(event);
                        }
                    },
                    node
                );

                cc.eventManager.addListener(
                    {
                        event : cc.EventListener.KEYBOARD,

                        onKeyPressed :  function (keyCode, event)
                        {
                            if (kg.codes_keys[keyCode]) self.keyboard_keys[kg.codes_keys[keyCode]] = true;

                            if (self.additional_callbacks.keyPressed)
                                self.additional_callbacks.keyPressed(keyCode, event);
                        },

                        onKeyReleased : function (keyCode, event)
                        {
                            if (kg.codes_keys[keyCode]) self.keyboard_keys[kg.codes_keys[keyCode]] = false;

                            if (self.additional_callbacks.keyReleased)
                                self.additional_callbacks.keyReleased(keyCode, event);
                        }
                    },
                    node
                );

                this.linked = true;
            }
        },

        /**
         * Отвязывает inputManager от ноды и очищает все данные
         * @param {cc.Node} node
         */
        unlink_with_node : function (node)
        {
            if (this.linked)
            {
                cc.eventManager.removeListeners(node);
                this.set_false_values();
                this.set_callbacks_to_null();
                this.linked = false;
            }
        },

        /**
         * Возвращает, нажата ли одна из клавиш WASD.
         * @return {boolean}
         */
        is_wasd : function ()
        {
            return this.keyboard_keys.W || this.keyboard_keys.A
                   || this.keyboard_keys.S || this.keyboard_keys.D;
        },

        /**
         * Возвращает, нажата ли одна из клавиш-стрелок.
         * @return {boolean}
         */
        is_arrows : function ()
        {
            return this.keyboard_keys.DOWN_ARROW || this.keyboard_keys.UP_ARROW
                   || this.keyboard_keys.LEFT_ARROW || this.keyboard_keys.RIGHT_ARROW;
        },

        /**
         * Возвращает, нажата ли клавиша CTRL.
         * @return {boolean}
         */
        is_ctrl : function ()
        {
            return this.keyboard_keys.CTRL;
        },

        /**
         * Возвращает, нажата ли левая кнопка мыши.
         * @return {boolean}
         */
        is_mouse_left_key : function ()
        {
            return this.mouse_keys.LEFT;
        },

        /**
         * Возвращает, нажата ли правая кнопка мыши.
         * @return {boolean}
         */
        is_mouse_right_key : function ()
        {
            return this.mouse_keys.RIGHT;
        },

        /**
         * Возвращает координаты мыши в новом объекте.
         * @return {cc.Point}
         */
        get_mouse_pos : function ()
        {
            return cc.p(this.mouse_pos.x, this.mouse_pos.y);
        },

        /**
         * Возвращает, нажата ли кнопка CTRL, согласно правилам обработки нажатий клавиш.
         * @return {boolean}
         */
        is_ctrl_play_rules : function ()
        {
            return this.is_ctrl();
        },

        /**
         * Возвращает направление персонажа согласно правилам обработки нажатий клавиш.
         * @return {NAPR}
         */
        check_NAPR_play_rules : function ()
        {
            var result = new NAPR (false, false, false, false);

            if (!this.is_ctrl())
            {
                if (this.is_arrows())
                {
                    result.left = this.keyboard_keys.LEFT_ARROW;
                    result.right = this.keyboard_keys.RIGHT_ARROW;
                    result.up = this.keyboard_keys.UP_ARROW;
                    result.down = this.keyboard_keys.DOWN_ARROW;
                }
                else {
                    result.left = this.keyboard_keys.A;
                    result.right = this.keyboard_keys.D;
                    result.up = this.keyboard_keys.W;
                    result.down = this.keyboard_keys.S;
                }
            }

            return result;
        },

        /**
         * Возвращает, нажата ли левая кнопка мыши, согласно правилам обработки нажатий клавиш.
         * @return {boolean}
         */
        is_mouse_left_key_play_rules : function ()
        {
            return (this.is_ctrl() || this.is_wasd() || this.is_arrows()) ? false : this.is_mouse_left_key();
        }
    };

    return new Ctor();
}();
