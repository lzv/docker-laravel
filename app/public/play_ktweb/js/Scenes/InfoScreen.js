kg.scenes.InfoScreen = kg.scenes.GameScreen.extend(
{
    ctor : function ()
    {
        this._super();

        var visibleSize = cc.director.getWinSize(), return_menu, text, l;

        return_menu = new kg.ctors.MouseAndKeyMenu(false, false);
        return_menu.addChild(new kg.ctors.NormalMenuItemLabel(
            new cc.LabelTTF("<-- вернуться в главное меню", "Arial", 36),
            this.onExitScreen.bind(this),
            this
        ));
        return_menu.alignItemsVerticallyWithPadding(10);
        return_menu.setAnchorPoint(0, 1);
        return_menu.setPosition(56, visibleSize.height);
        this.addChild(return_menu, 0);

        text = "Однажды Дед и Бабка решили испечь хлеба. Наделали из теста колобков, но печь маленькая, " +
            "и \nпомещается только один. Поставили они в печь первого колобка, и пока ждали, остальные " +
            "колобки\nи поразбежались! Заплакали Дед и Бабка. А тут и первый колобок испекся. Выходит " +
            "он из печи и \nговорит им: \"Не плачь Дед, не плачь Бабка! Верну я вам ваших колобков. С добрым " +
            "словом и \nпистолетом я смогу их убедить!\" Взял колобок кинжал и пошел искать остальных колобков. " +
            "Кто не \nспрятался, он не виноват!";
        l = new cc.LabelTTF(
            text, "Arial", 32,
            cc.size(visibleSize.width - 20, visibleSize.height - 76),
            cc.TEXT_ALIGNMENT_LEFT, cc.VERTICAL_TEXT_ALIGNMENT_TOP
        );
        l.setAnchorPoint(0.5, 0.5);
        l.setPosition(visibleSize.width / 2, visibleSize.height / 2 - 28);
        l.setColor(cc.color(0x88, 0xff, 0x88));
        this.addChild(l, 1);

        text = "Всем привет! Это еще не полноценная игра, а скорей заготовка для нее, основа. Для полноценной \nигры " +
            "нужно добавить уровней, контента, да и нарисовать все покрасивей. Сделал же я эту игру для \nтого, " +
            "что бы получить опыт в самостоятельном выполнении проекта такой сложности, и моя цель \nдостигнута. " +
            "Если же кто-нибудь заинтересуется в развитии этой заготовки до полноценной игры, \nсвяжитесь со мной: " +
            "vic2_@mail.ru, сайт lzv.name.";
        l = new cc.LabelTTF(
            text, "Arial", 32,
            cc.size(visibleSize.width - 20, visibleSize.height / 2),
            cc.TEXT_ALIGNMENT_LEFT, cc.VERTICAL_TEXT_ALIGNMENT_TOP
        );
        l.setAnchorPoint(0.5, 1);
        l.setPosition(visibleSize.width / 2, visibleSize.height / 2 + 180);
        this.addChild(l, 2);

        // Нет поиска пути и преследования врага.
        text = "Используйте кнопки стрелок или WASD, что бы напрямую управлять персонажем. Кликните \nпо карте, что бы " +
            "персонаж пошел напрямую к той точке. Если во время движения понадобится \nостановиться на месте, нажмите ctrl. " +
            "Нажмите и удерживайте правую кнопку мыши, что бы \nатаковать в указанном направлении, даже во время движения. " +
            "Нажмите C, что бы открыть окно \nперсонажа, в котором можно повысить его характеристики при получении уровня.";
        l = new cc.LabelTTF(
            text, "Arial", 32,
            cc.size(visibleSize.width - 20, visibleSize.height / 2),
            cc.TEXT_ALIGNMENT_LEFT, cc.VERTICAL_TEXT_ALIGNMENT_TOP
        );
        l.setAnchorPoint(0.5, 1);
        l.setPosition(visibleSize.width / 2, visibleSize.height / 2 - 35);
        l.setColor(cc.color(0x88, 0xff, 0x88));
        this.addChild(l, 3);
    },

    onExitScreen : function ()
    {
        kg.utils.preloadAndRun(
            kg.res_arr.startScreen,
            function () {
                return new cc.TransitionSlideInL(0.5, new kg.scenes.StartScreen());
            },
            function (scene) {
                return new cc.TransitionSlideInL(0.5, scene);
            }
        );
    },

    onEnterTransitionDidFinish : function ()
    {
        this._super();
        var self = this;
        kg.inputManager.additional_callbacks.keyPressed = function (keyCode, event) {
            if (keyCode == kg.keys_codes.ESC) self.onExitScreen();
        };
    }
});
