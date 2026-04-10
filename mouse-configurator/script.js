(function(){
    let selectedButton = null;
    let currentDPIMode = 1;
    let isUSB = true;
    let batteryPercent = 95;
    let isRecordingMacro = false;
    let macroKeysArray = [];
    let macroText = "Макрос не записан";

    let dpiValues = {
        1: 600,
        2: 1400,
        3: 1600
    };

    let buttonAssignments = {
        left: "Левая кнопка",
        right: "Правая кнопка",
        side1: "Назад",
        side2: "Вперед",
        side3: macroText,
        dpi: "Переключение DPI"
    };

    function saveToStorage(){
        let data = {
            dpiValues: dpiValues,
            currentDPIMode: currentDPIMode,
            isUSB: isUSB,
            buttonAssignments: buttonAssignments,
            macroText: macroText,
            macroKeys: macroKeysArray
        };
        localStorage.setItem("rdv_mouse_data", JSON.stringify(data));
        showMessage("Настройки сохранены", "#6bffb8");
    }

    function loadFromStorage(){
        let saved = localStorage.getItem("rdv_mouse_data");
        if(saved){
            try{
                let data = JSON.parse(saved);
                if(data.dpiValues) dpiValues = data.dpiValues;
                if(data.currentDPIMode) currentDPIMode = data.currentDPIMode;
                if(data.isUSB !== undefined) isUSB = data.isUSB;
                if(data.buttonAssignments) buttonAssignments = data.buttonAssignments;
                if(data.macroText) macroText = data.macroText;
                if(data.macroKeys) macroKeysArray = data.macroKeys;
                if(buttonAssignments.side3 === undefined || buttonAssignments.side3 === "Макрос не записан"){
                    buttonAssignments.side3 = macroText;
                }
                updateUI();
            }catch(e){}
        }
        refreshUIelements();
    }

    function refreshUIelements(){
        document.getElementById("dpi1").value = dpiValues[1];
        document.getElementById("dpi2").value = dpiValues[2];
        document.getElementById("dpi3").value = dpiValues[3];
        document.getElementById("currentDPIshow").innerText = dpiValues[currentDPIMode];
        
        if(isUSB){
            document.getElementById("modeText").innerText = "USB проводной";
            batteryPercent = 95;
        } else {
            document.getElementById("modeText").innerText = "Bluetooth";
            batteryPercent = 85;
        }
        document.getElementById("batteryText").innerText = batteryPercent + "%";
        document.getElementById("batteryFill").style.width = batteryPercent + "%";
        
        if(selectedButton && buttonAssignments[selectedButton]){
            let names = {left:"Левая кнопка", right:"Правая кнопка", side1:"Боковая B1", side2:"Боковая B2", side3:"Боковая B3", dpi:"DPI"};
            document.getElementById("selectedName").innerText = names[selectedButton] || selectedButton;
            document.getElementById("selectedAction").innerText = buttonAssignments[selectedButton];
        } else {
            document.getElementById("selectedName").innerText = "—";
            document.getElementById("selectedAction").innerText = "—";
        }
        
        document.getElementById("macroDisplay").innerText = macroText;
        if(macroKeysArray.length > 0){
            document.getElementById("macroKeys").innerHTML = "[ " + macroKeysArray.join(" + ") + " ]";
        } else {
            document.getElementById("macroKeys").innerHTML = "[ пусто ]";
        }
    }

    function updateUI(){
        refreshUIelements();
    }

    function assignActionToButton(action){
        if(!selectedButton){
            showMessage("Сначала нажмите на кнопку мыши на схеме", "#ff8888");
            return;
        }
        
        if(selectedButton === "side3" && isRecordingMacro){
            showMessage("Сначала остановите запись макроса", "#ff8888");
            return;
        }
        
        buttonAssignments[selectedButton] = action;
        
        if(selectedButton === "side3"){
            macroText = action;
            if(!action.includes("Макрос") && action !== "Макрос не записан"){
                macroKeysArray = [];
            }
            updateUI();
        }
        
        updateUI();
        showMessage("Назначено: " + action, "#6bffb8");
        saveToStorage();
    }

    function startMacroRecording(){
        if(selectedButton !== "side3"){
            showMessage("Выберите боковую кнопку B3 на схеме мыши", "#ff8888");
            return;
        }
        isRecordingMacro = true;
        macroKeysArray = [];
        document.getElementById("recordMacro").classList.add("recording");
        document.getElementById("recordMacro").innerHTML = "⏹Остановить запись";
        document.getElementById("macroKeys").innerHTML = "[ запись... ]";
        showMessage("Запись макроса... нажимайте на горячие клавиши справа", "#ffd93d");
    }

    function stopMacroRecording(){
        isRecordingMacro = false;
        document.getElementById("recordMacro").classList.remove("recording");
        document.getElementById("recordMacro").innerHTML = "Записать макрос";
        
        if(macroKeysArray.length > 0){
            macroText = "Макрос: " + macroKeysArray.join(" + ");
            buttonAssignments.side3 = macroText;
        } else {
            macroText = "Макрос не записан";
            buttonAssignments.side3 = macroText;
        }
        
        if(macroKeysArray.length > 0){
            document.getElementById("macroKeys").innerHTML = "[ " + macroKeysArray.join(" + ") + " ]";
        } else {
            document.getElementById("macroKeys").innerHTML = "[ пусто ]";
        }
        
        updateUI();
        showMessage("Макрос сохранен", "#6bffb8");
        saveToStorage();
    }

    function addKeyToMacro(keyName){
        if(!isRecordingMacro){
            return false;
        }
        macroKeysArray.push(keyName);
        document.getElementById("macroKeys").innerHTML = "[ " + macroKeysArray.join(" + ") + " ]";
        return true;
    }

    function clearMacroData(){
        macroKeysArray = [];
        macroText = "Макрос не записан";
        buttonAssignments.side3 = macroText;
        if(isRecordingMacro){
            isRecordingMacro = false;
            document.getElementById("recordMacro").classList.remove("recording");
            document.getElementById("recordMacro").innerHTML = "Записать макрос";
        }
        updateUI();
        showMessage("Макрос удален", "#ffd93d");
        saveToStorage();
    }

    function switchDPI(){
        let next = currentDPIMode + 1;
        if(next > 3) next = 1;
        currentDPIMode = next;
        updateUI();
        showMessage("DPI переключен: " + dpiValues[currentDPIMode], "#6bffb8");
        saveToStorage();
    }

    function resetToFactory(){
        dpiValues = {1:600, 2:1400, 3:1600};
        currentDPIMode = 1;
        isUSB = true;
        macroKeysArray = [];
        macroText = "Макрос не записан";
        buttonAssignments = {
            left: "Левая кнопка",
            right: "Правая кнопка",
            side1: "Назад",
            side2: "Вперед",
            side3: macroText,
            dpi: "Переключение DPI"
        };
        if(isRecordingMacro){
            isRecordingMacro = false;
            document.getElementById("recordMacro").classList.remove("recording");
            document.getElementById("recordMacro").innerHTML = "Записать макрос";
        }
        updateUI();
        showMessage("Сброс к заводским настройкам", "#ffd93d");
        saveToStorage();
    }

    function toggleConnectionMode(){
        isUSB = !isUSB;
        updateUI();
        showMessage(isUSB ? "USB режим (зарядка)" : "Bluetooth режим", "#ffd93d");
        saveToStorage();
    }

    function showMessage(msg, color){
        let msgBox = document.getElementById("messageArea");
        msgBox.innerHTML = msg;
        msgBox.style.color = color;
        setTimeout(() => {
            if(msgBox.innerHTML === msg){
                msgBox.innerHTML = "Готово. Выберите кнопку на схеме мыши";
                msgBox.style.color = "#6bffb8";
            }
        }, 2500);
    }

    document.addEventListener("DOMContentLoaded", function(){
        loadFromStorage();

        document.querySelectorAll(".mouse-btn").forEach(btn => {
            btn.addEventListener("click", function(){
                document.querySelectorAll(".mouse-btn").forEach(b => b.classList.remove("active"));
                this.classList.add("active");
                selectedButton = this.getAttribute("data-btn");
                updateUI();
            });
        });

        document.querySelectorAll("#actionsGrid button").forEach(btn => {
            btn.addEventListener("click", function(){
                let action = this.getAttribute("data-action");
                if(action){
                    let added = addKeyToMacro(action);
                    if(!added){
                        assignActionToButton(action);
                    }
                }
            });
        });

        document.getElementById("recordMacro").addEventListener("click", function(){
            if(isRecordingMacro){
                stopMacroRecording();
            } else {
                startMacroRecording();
            }
        });

        document.getElementById("clearMacro").addEventListener("click", clearMacroData);

        document.getElementById("dpi1").addEventListener("change", function(){
            dpiValues[1] = parseInt(this.value);
            updateUI();
            saveToStorage();
        });
        document.getElementById("dpi2").addEventListener("change", function(){
            dpiValues[2] = parseInt(this.value);
            updateUI();
            saveToStorage();
        });
        document.getElementById("dpi3").addEventListener("change", function(){
            dpiValues[3] = parseInt(this.value);
            updateUI();
            saveToStorage();
        });

        document.getElementById("switchDpi").addEventListener("click", switchDPI);
        document.getElementById("modeBtn").addEventListener("click", toggleConnectionMode);
        document.getElementById("saveBtn").addEventListener("click", function(){
            saveToStorage();
            showMessage("Все настройки сохранены", "#6bffb8");
        });
        document.getElementById("resetBtn").addEventListener("click", resetToFactory);
    });
})();