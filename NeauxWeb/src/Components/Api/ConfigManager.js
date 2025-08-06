const ConfigManager = {

    ToggleConfig: function (value) {
        let temp = null;
        try {
            temp = !JSON.parse(value);
        } catch (ex) {
            console.log(ex);
        }
        return temp == null ? value : temp;
    },

}

export default ConfigManager;