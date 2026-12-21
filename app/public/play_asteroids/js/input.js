(function() {

    var pressedKeys = {};

    function setKey(event, status) {

	    var need_prevent_default = false;
        var code = event.keyCode;
        var key;

        switch(code) {
	        case 32:
	            key = 'SPACE'; need_prevent_default = true; break;
	        case 37:
	            key = 'LEFT'; need_prevent_default = true; break;
	        case 38:
	            key = 'UP'; need_prevent_default = true; break;
	        case 39:
	            key = 'RIGHT'; need_prevent_default = true; break;
	        case 40:
	            key = 'DOWN'; need_prevent_default = true; break;
	        default:
	            key = String.fromCharCode(code);
        }

        pressedKeys[key] = status;
	    return need_prevent_default;
    }

    document.addEventListener('keydown', function(e) {
        if (setKey(e, true)) e.preventDefault();
    });

    document.addEventListener('keyup', function(e) {
        setKey(e, false);
    });

    window.addEventListener('blur', function() {
        pressedKeys = {};
    });

    window.input = {
        isDown: function(key) {
            return pressedKeys[key.toUpperCase()];
        }
    };
})();