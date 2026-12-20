cc.game.onStart = function()
{
    cc.view.adjustViewPort(true);
    cc.view.setDesignResolutionSize(1600, 1000, cc.ResolutionPolicy.SHOW_ALL);
    cc.view.resizeWithBrowserSize(false);

    kg.utils.preloadAndRun(kg.res_arr.startScreen, kg.scenes.StartScreen);
};

cc.game.run();
