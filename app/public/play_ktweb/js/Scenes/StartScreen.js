kg.scenes.StartScreen = kg.scenes.GameScreen.extend(
{
    ctor : function ()
    {
        this._super();

        var winSize = cc.director.getWinSize(), item;
        var menu = new kg.ctors.MouseAndKeyMenu(true, true);

        item = new kg.ctors.NormalMenuItemLabel(
            new cc.LabelTTF("Новая игра", "Arial", 40),
            this.onNewGame.bind(this),
            this
        );
        menu.addChild(item);

        item = new kg.ctors.NormalMenuItemLabel(
            new cc.LabelTTF("Продолжить игру", "Arial", 40),
            this.onContinueGame.bind(this),
            this
        );
        item.setEnabled(kg.db.f.is_save_exist());
        menu.addChild(item);

        item = new kg.ctors.NormalMenuItemLabel(
            new cc.LabelTTF("Информация", "Arial", 40),
            this.onShowInfo.bind(this),
            this
        );
        menu.addChild(item);

        /*
        * В C++ версии есть еще пункт "Выход", но здесь cc.director.end() просто останавливает работу кокоса.
        * А выход осуществляется закрытием вкладки браузера, что пользователь делает вручную.
        */

        menu.alignItemsVerticallyWithPadding(10);
        menu.setAnchorPoint(0.5, 0.5);
        menu.setPosition(winSize.width / 2, winSize.height / 2);

        this.addChild(menu);
    },

    onNewGame : function ()
    {
        kg.db.f.init_default_values();
        kg.utils.preloadAndRun(
            kg.scenes.PlayScreen.getNeedRes(),
            function () {
                return new cc.TransitionFade(0.5, new kg.scenes.PlayScreen(), cc.color(0, 0, 0));
            }
        );
    },

    onContinueGame : function ()
    {
        if (kg.db.f.is_save_exist())
        {
            kg.db.f.load();
            kg.utils.preloadAndRun(
                kg.scenes.PlayScreen.getNeedRes(),
                function () {
                    return new cc.TransitionFade(0.5, new kg.scenes.PlayScreen(), cc.color(0, 0, 0));
                }
            );
        }
    },

    onShowInfo : function ()
    {
        kg.utils.preloadAndRun(
            kg.res_arr.infoScreen,
            function () {
                return new cc.TransitionSlideInR(0.5, new kg.scenes.InfoScreen());
            },
            function (scene) {
                return new cc.TransitionSlideInR(0.5, scene);
            }
        );
    },

    onExitGame : undefined
});
