// Анимация загрузки и инициализация системы
document.addEventListener('DOMContentLoaded', () => {
    // Проверка первого запуска
    const isFirstRun = !localStorage.getItem('userProfile');
    
    const bootScreen = document.getElementById('boot-screen');
    const userSetupScreen = document.getElementById('user-setup-screen');
    const installationScreen = document.getElementById('installation-screen');
    const desktop = document.getElementById('desktop');
    const loadingProgress = document.querySelector('.loading-progress');
    const loadingText = document.querySelector('.loading-text');
    const loadingStatus = document.querySelector('.loading-status');
    
    let progress = 0;
    const statusMessages = [
        'Инициализация компонентов...',
        'Загрузка ядра системы...',
        'Проверка оборудования...',
        'Настройка драйверов...',
        'Подготовка интерфейса...'
    ];
    
    let statusIndex = 0;

    // Обновление статуса загрузки
    const statusInterval = setInterval(() => {
        if (statusIndex < statusMessages.length) {
            loadingStatus.textContent = statusMessages[statusIndex];
            statusIndex++;
        }
    }, 800);

    const bootInterval = setInterval(() => {
        progress += Math.random() * 8;
        if (progress >= 100) {
            progress = 100;
            clearInterval(bootInterval);
            clearInterval(statusInterval);
            
            setTimeout(() => {
                bootScreen.style.opacity = '0';
                setTimeout(() => {
                    bootScreen.style.display = 'none';
                    
                    if (isFirstRun) {
                        // Показываем экран создания пользователя
                        userSetupScreen.classList.remove('hidden');
                    } else {
                        // Загружаем профиль и показываем установку
                        loadUserProfile();
                        startInstallation();
                    }
                }, 800);
            }, 500);
        }
        loadingProgress.style.width = `${progress}%`;
        loadingText.textContent = `Загрузка системы... ${Math.floor(progress)}%`;
    }, 150);

    // Обработка формы создания пользователя
    const userSetupForm = document.getElementById('user-setup-form');
    const avatarOptions = document.querySelectorAll('.avatar-option');
    const themeOptions = document.querySelectorAll('.theme-option');
    
    let selectedAvatar = '👨';
    let selectedTheme = 'blue';

    // Выбор аватара
    avatarOptions.forEach(option => {
        option.addEventListener('click', () => {
            avatarOptions.forEach(o => o.classList.remove('selected'));
            option.classList.add('selected');
            selectedAvatar = option.textContent;
        });
    });

    // Выбор темы
    themeOptions.forEach(option => {
        option.addEventListener('click', () => {
            themeOptions.forEach(o => o.classList.remove('selected'));
            option.classList.add('selected');
            selectedTheme = option.dataset.theme;
        });
    });

    // Отправка формы
    userSetupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        
        if (username.length < 2) {
            alert('Имя пользователя должно быть не менее 2 символов');
            return;
        }

        // Сохраняем профиль пользователя
        const userProfile = {
            name: username,
            avatar: selectedAvatar,
            theme: selectedTheme,
            createdAt: new Date().toISOString()
        };
        
        localStorage.setItem('userProfile', JSON.stringify(userProfile));
        
        // Скрываем экран создания пользователя и показываем установку
        userSetupScreen.classList.add('hidden');
        startInstallation();
    });

    // Функция загрузки профиля
    function loadUserProfile() {
        const profile = JSON.parse(localStorage.getItem('userProfile'));
        if (profile) {
            updateUserInterface(profile);
        }
    }

    // Функция обновления интерфейса с данными пользователя
    function updateUserInterface(profile) {
        document.querySelectorAll('.user-avatar, .start-user-avatar').forEach(el => {
            el.textContent = profile.avatar;
        });
        document.querySelectorAll('.user-name, .start-user-name').forEach(el => {
            el.textContent = profile.name;
        });
        
        // Применяем тему
        applyTheme(profile.theme);
    }

    // Функция применения темы
    function applyTheme(theme) {
        const themes = {
            blue: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            purple: 'linear-gradient(135deg, #c471ed 0%, #f64f59 100%)',
            green: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
            orange: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
        };
        
        document.documentElement.style.setProperty('--theme-gradient', themes[theme]);
    }

    // Функция имитации установки
    function startInstallation() {
        installationScreen.classList.remove('hidden');
        
        const steps = [
            { id: 'step-1', duration: 1500 },
            { id: 'step-2', duration: 2000 },
            { id: 'step-3', duration: 1500 },
            { id: 'step-4', duration: 1000 }
        ];
        
        const installationProgress = document.querySelector('.installation-progress');
        const installationText = document.querySelector('.installation-text');
        let totalProgress = 0;
        const stepProgress = 100 / steps.length;

        async function runStep(step, index) {
            const stepEl = document.getElementById(step.id);
            stepEl.classList.add('active');
            
            const progressBar = stepEl.querySelector('.step-progress');
            let stepProg = 0;
            
            return new Promise(resolve => {
                const interval = setInterval(() => {
                    stepProg += 5;
                    if (stepProg >= 100) {
                        stepProg = 100;
                        clearInterval(interval);
                        stepEl.classList.remove('active');
                        stepEl.classList.add('completed');
                        totalProgress += stepProgress;
                        installationProgress.style.width = `${totalProgress}%`;
                        installationText.textContent = `${Math.floor(totalProgress)}%`;
                        resolve();
                    }
                }, step.duration / 20);
            });
        }

        async function runInstallation() {
            for (let i = 0; i < steps.length; i++) {
                await runStep(steps[i], i);
            }
            
            setTimeout(() => {
                installationScreen.style.opacity = '0';
                setTimeout(() => {
                    installationScreen.style.display = 'none';
                    desktop.classList.remove('hidden');
                    initializeDesktop();
                }, 800);
            }, 1000);
        }

        runInstallation();
    }

    // Инициализация рабочего стола
    function initializeDesktop() {
        const profile = JSON.parse(localStorage.getItem('userProfile'));
        if (profile) {
            updateUserInterface(profile);
        }
        
        updateTime();
        updateDate();
        renderDesktopIcons();
        renderDock();
        renderStartMenuApps();
        
        // Уведомление о завершении установки
        showNotification('Добро пожаловать в WebOS 2.0!', 'Система готова к работе', 'success');
    }

    // Обновление времени
    function updateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('ru-RU');
        document.getElementById('time-display').textContent = timeString;
        setTimeout(updateTime, 1000);
    }

    // Обновление даты
    function updateDate() {
        const now = new Date();
        const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
        const dateString = now.toLocaleDateString('ru-RU', options);
        document.getElementById('date-display').textContent = dateString.charAt(0).toUpperCase() + dateString.slice(1);
    }

    // Рендеринг иконок рабочего стола
    function renderDesktopIcons() {
        const apps = getAppsList();
        const container = document.getElementById('desktop-icons');
        container.innerHTML = '';
        
        apps.slice(0, 6).forEach(app => {
            const icon = createDesktopIcon(app);
            container.appendChild(icon);
        });
    }

    // Создание иконки для рабочего стола
    function createDesktopIcon(app) {
        const div = document.createElement('div');
        div.className = 'icon';
        div.dataset.app = app.id;
        div.innerHTML = `
            <div class="icon-image">${app.icon}</div>
            <span>${app.name}</span>
        `;
        div.addEventListener('dblclick', () => openApp(app.id));
        return div;
    }

    // Рендеринг Dock панели
    function renderDock() {
        const apps = getAppsList();
        const container = document.getElementById('dock-items');
        container.innerHTML = '';
        
        apps.slice(0, 8).forEach(app => {
            const item = createDockItem(app);
            container.appendChild(item);
        });
    }

    // Создание элемента Dock
    function createDockItem(app) {
        const div = document.createElement('div');
        div.className = 'dock-item';
        div.dataset.app = app.id;
        div.innerHTML = app.icon;
        div.title = app.name;
        div.addEventListener('click', () => openApp(app.id));
        return div;
    }

    // Рендеринг приложений в меню Пуск
    function renderStartMenuApps() {
        const apps = getAppsList();
        const container = document.getElementById('start-menu-apps');
        container.innerHTML = '';
        
        apps.forEach(app => {
            const item = createStartMenuItem(app);
            container.appendChild(item);
        });
    }

    // Создание элемента меню Пуск
    function createStartMenuItem(app) {
        const div = document.createElement('div');
        div.className = 'start-menu-item';
        div.dataset.app = app.id;
        div.innerHTML = `
            <div class="start-menu-item-icon">${app.icon}</div>
            <span>${app.name}</span>
        `;
        div.addEventListener('click', () => {
            openApp(app.id);
            toggleStartMenu();
        });
        return div;
    }

    // Список приложений
    function getAppsList() {
        return [
            { id: 'browser', name: 'Браузер', icon: '🌐' },
            { id: 'notepad', name: 'Блокнот', icon: '📝' },
            { id: 'calculator', name: 'Калькулятор', icon: '🔢' },
            { id: 'ball', name: 'Мяч', icon: '⚽' },
            { id: 'store', name: 'Магазин', icon: '🛒' },
            { id: 'settings', name: 'Настройки', icon: '⚙️' },
            { id: 'paint', name: 'Paint', icon: '🎨' },
            { id: 'calendar', name: 'Календарь', icon: '📅' },
            { id: 'terminal', name: 'Терминал', icon: '💻' }
        ];
    }

    // Открытие приложения
    function openApp(appId) {
        showNotification('Запуск приложения', `Открывается ${getAppName(appId)}...`, 'info');
    }

    // Получение имени приложения
    function getAppName(appId) {
        const apps = getAppsList();
        const app = apps.find(a => a.id === appId);
        return app ? app.name : appId;
    }

    // Переключение меню Пуск
    const startButtonTop = document.querySelector('.start-button-top');
    const startMenu = document.getElementById('start-menu');
    
    function toggleStartMenu() {
        startMenu.classList.toggle('hidden');
    }
    
    startButtonTop.addEventListener('click', toggleStartMenu);

    // Закрытие меню Пуск при клике вне его
    document.addEventListener('click', (e) => {
        if (!startMenu.contains(e.target) && !startButtonTop.contains(e.target)) {
            startMenu.classList.add('hidden');
        }
    });

    // Кнопки в меню Пуск
    document.getElementById('settings-btn')?.addEventListener('click', () => {
        openApp('settings');
        toggleStartMenu();
    });

    document.getElementById('power-btn')?.addEventListener('click', () => {
        if (confirm('Вы действительно хотите выключить систему?')) {
            location.reload();
        }
    });

    // Система уведомлений
    function showNotification(title, message, type = 'info') {
        const container = document.getElementById('notifications-container');
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-title">${title}</div>
            <div class="notification-message">${message}</div>
        `;
        container.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('notification-hide');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
});
        const timeElement = document.querySelector('.time');
        const now = new Date();
        timeElement.textContent = now.toLocaleTimeString('ru-RU');
    }
    setInterval(updateTime, 1000);
    updateTime();

    // Обработчик кнопки Пуск
    const startButton = document.querySelector('.start-button');
    const startMenu = document.createElement('div');
    startMenu.className = 'start-menu';
    startMenu.innerHTML = `
        <div class="start-menu-content">
            <div class="start-menu-item" data-app="ball">
                <svg class="start-menu-icon" viewBox="0 0 24 24" width="24" height="24">
                    <circle cx="12" cy="12" r="10" fill="#00ff00"/>
                </svg>
                Прыгающий мяч
            </div>
            <div class="start-menu-item" data-app="notepad">
                <svg class="start-menu-icon" viewBox="0 0 24 24" width="24" height="24">
                    <rect x="4" y="4" width="16" height="16" fill="white" stroke="#333" stroke-width="2"/>
                    <line x1="8" y1="8" x2="16" y2="8" stroke="#333" stroke-width="2"/>
                    <line x1="8" y1="12" x2="16" y2="12" stroke="#333" stroke-width="2"/>
                    <line x1="8" y1="16" x2="16" y2="16" stroke="#333" stroke-width="2"/>
                </svg>
                Блокнот
            </div>
            <div class="start-menu-item" data-app="calculator">
                <svg class="start-menu-icon" viewBox="0 0 24 24" width="24" height="24">
                    <rect x="4" y="4" width="16" height="16" fill="#f0f0f0" stroke="#333" stroke-width="2"/>
                    <rect x="6" y="6" width="12" height="4" fill="#333"/>
                    <circle cx="8" cy="12" r="1" fill="#333"/>
                    <circle cx="12" cy="12" r="1" fill="#333"/>
                    <circle cx="16" cy="12" r="1" fill="#333"/>
                    <circle cx="8" cy="16" r="1" fill="#333"/>
                    <circle cx="12" cy="16" r="1" fill="#333"/>
                    <circle cx="16" cy="16" r="1" fill="#333"/>
                </svg>
                Калькулятор
            </div>
            <div class="start-menu-item" data-app="browser">
                <svg class="start-menu-icon" viewBox="0 0 24 24" width="24" height="24">
                    <circle cx="12" cy="12" r="10" fill="#4285f4"/>
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" fill="white"/>
                    <path d="M12 6c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm0 10c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4z" fill="#4285f4"/>
                </svg>
                Браузер
            </div>
            <div class="start-menu-item" data-app="paint">
                <svg class="start-menu-icon" viewBox="0 0 24 24" width="24" height="24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" fill="#ff6b6b"/>
                    <path d="M12 6c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm0 10c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4z" fill="#ff6b6b"/>
                </svg>
                Paint
            </div>
            <div class="start-menu-item" data-app="calendar">
                <svg class="start-menu-icon" viewBox="0 0 24 24" width="24" height="24">
                    <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zM9 14H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2zm-8 4H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2z" fill="#FF9800"/>
                </svg>
                Календарь
            </div>
            <div class="start-menu-item" data-app="notes">
                <svg class="start-menu-icon" viewBox="0 0 24 24" width="24" height="24">
                    <path d="M22 10l-6-6H4c-1.1 0-2 .9-2 2v12.01c0 1.1.9 1.99 2 1.99l16-.01c1.1 0 2-.89 2-1.99v-8zm-7-4.5l5.5 5.5H15V5.5z" fill="#FFC107"/>
                </svg>
                Заметки
            </div>
            <div class="start-menu-item" data-app="terminal">
                <svg class="start-menu-icon" viewBox="0 0 24 24" width="24" height="24">
                    <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V8h16v10zm-2-1h-6v-2h6v2zm0-4H10v-2h8v2z" fill="#00BCD4"/>
                </svg>
                Терминал
            </div>
        </div>
    `;
    document.body.appendChild(startMenu);

    let isStartMenuVisible = false;

    startButton.addEventListener('click', () => {
        isStartMenuVisible = !isStartMenuVisible;
        startMenu.style.display = isStartMenuVisible ? 'block' : 'none';
    });

    // Закрытие меню при клике вне его
    document.addEventListener('click', (e) => {
        if (!startMenu.contains(e.target) && !startButton.contains(e.target)) {
            isStartMenuVisible = false;
            startMenu.style.display = 'none';
        }
    });

    // Обработка кликов по пунктам меню
    startMenu.addEventListener('click', (e) => {
        const menuItem = e.target.closest('.start-menu-item');
        if (menuItem) {
            const app = menuItem.dataset.app;
            const icon = document.querySelector(`.icon[data-app="${app}"]`);
            if (icon) {
                icon.click();
            }
            isStartMenuVisible = false;
            startMenu.style.display = 'none';
        }
    });

    // Обновление иконок на рабочем столе
    updateDesktopIcons();

    // Добавляем контекстное меню для рабочего стола
    desktop.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const desktopMenu = document.createElement('div');
        desktopMenu.className = 'context-menu';
        desktopMenu.innerHTML = `
            <div class="context-menu-item" id="create-folder">Создать папку</div>
            <div class="context-menu-item" id="change-wallpaper">Сменить фон</div>
        `;
        desktopMenu.style.left = e.pageX + 'px';
        desktopMenu.style.top = e.pageY + 'px';
        document.body.appendChild(desktopMenu);

        // Обработчики для контекстного меню рабочего стола
        document.getElementById('create-folder').addEventListener('click', () => {
            createNewFolder();
            desktopMenu.remove();
        });

        document.getElementById('change-wallpaper').addEventListener('click', () => {
            const wallpaperUrl = prompt('Введите URL изображения для фона:', '');
            if (wallpaperUrl) {
                desktop.style.backgroundImage = `url(${wallpaperUrl})`;
                desktop.style.backgroundSize = 'cover';
                desktop.style.backgroundPosition = 'center';
                desktop.style.backgroundRepeat = 'no-repeat';
                localStorage.setItem('wallpaper', wallpaperUrl);
            }
            desktopMenu.remove();
        });

        // Закрытие меню при клике вне его
        document.addEventListener('click', () => desktopMenu.remove(), { once: true });
    });

    // Добавляем обработчик двойного клика для эмуляции правого клика
    document.addEventListener('dblclick', (e) => {
        e.preventDefault();
        const contextMenu = document.createElement('div');
        contextMenu.className = 'context-menu';
        contextMenu.innerHTML = `
            <div class="context-menu-item" id="create-folder">Создать папку</div>
            <div class="context-menu-item" id="change-wallpaper">Сменить фон</div>
        `;
        contextMenu.style.left = e.pageX + 'px';
        contextMenu.style.top = e.pageY + 'px';
        document.body.appendChild(contextMenu);

        // Обработчики для контекстного меню
        document.getElementById('create-folder').addEventListener('click', () => {
            createNewFolder();
            contextMenu.remove();
        });

        document.getElementById('change-wallpaper').addEventListener('click', () => {
            const wallpaperUrl = prompt('Введите URL изображения для фона:', '');
            if (wallpaperUrl) {
                desktop.style.backgroundImage = `url(${wallpaperUrl})`;
                desktop.style.backgroundSize = 'cover';
                desktop.style.backgroundPosition = 'center';
                desktop.style.backgroundRepeat = 'no-repeat';
                localStorage.setItem('wallpaper', wallpaperUrl);
            }
            contextMenu.remove();
        });

        // Закрытие меню при клике вне его
        document.addEventListener('click', () => contextMenu.remove(), { once: true });
    });
});

// Управление окнами
class Window {
    constructor(title, content) {
        this.title = title;
        this.content = content;
        this.element = null;
        this.isDragging = false;
        this.dragOffset = { x: 0, y: 0 };
        this.create();
    }

    create() {
        const windowElement = document.createElement('div');
        windowElement.className = 'window';
        windowElement.style.zIndex = '1000';
        windowElement.innerHTML = `
            <div class="window-header">
                <div class="window-title">${this.title}</div>
                <div class="window-controls">
                    <div class="window-control minimize"></div>
                    <div class="window-control maximize"></div>
                    <div class="window-control close"></div>
                </div>
            </div>
            <div class="window-content">${this.content}</div>
        `;

        document.getElementById('windows-container').appendChild(windowElement);
        this.element = windowElement;

        // Сделать окно перетаскиваемым
        const header = windowElement.querySelector('.window-header');
        header.addEventListener('mousedown', (e) => {
            this.isDragging = true;
            this.dragOffset = {
                x: e.clientX - windowElement.offsetLeft,
                y: e.clientY - windowElement.offsetTop
            };
            // Увеличиваем z-index при перетаскивании
            const allWindows = document.querySelectorAll('.window');
            allWindows.forEach(window => {
                window.style.zIndex = '100';
            });
            windowElement.style.zIndex = '1000';
        });

        document.addEventListener('mousemove', (e) => {
            if (this.isDragging) {
                windowElement.style.left = `${e.clientX - this.dragOffset.x}px`;
                windowElement.style.top = `${e.clientY - this.dragOffset.y}px`;
            }
        });

        document.addEventListener('mouseup', () => {
            this.isDragging = false;
        });

        // Управление окном
        const closeBtn = windowElement.querySelector('.window-control.close');
        closeBtn.addEventListener('click', () => {
            windowElement.remove();
        });

        const minimizeBtn = windowElement.querySelector('.window-control.minimize');
        minimizeBtn.addEventListener('click', () => {
            windowElement.style.display = 'none';
        });

        const maximizeBtn = windowElement.querySelector('.window-control.maximize');
        maximizeBtn.addEventListener('click', () => {
            if (windowElement.style.width === '100%') {
                windowElement.style.width = 'auto';
                windowElement.style.height = 'auto';
            } else {
                windowElement.style.width = '100%';
                windowElement.style.height = 'calc(100% - 40px)';
            }
        });

        // Позиционирование окна по центру
        windowElement.style.left = '50%';
        windowElement.style.top = '50%';
        windowElement.style.transform = 'translate(-50%, -50%)';
    }
}

// Приложение "Прыгающий мяч"
class BallApp {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.ball = {
            x: 150,
            y: 150,
            radius: 20,
            dx: 4,
            dy: 4,
            color: '#00ff00'
        };
        this.animate = this.animate.bind(this);
    }

    create() {
        return `
            <div class="ball-app">
                <canvas id="ball-canvas" width="600" height="400"></canvas>
            </div>
        `;
    }

    init() {
        this.canvas = document.getElementById('ball-canvas');
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        
        // Устанавливаем размеры canvas в зависимости от размера окна
        const windowContent = this.canvas.parentElement;
        const windowRect = windowContent.getBoundingClientRect();
        this.canvas.width = windowRect.width - 40; // Учитываем padding
        this.canvas.height = windowRect.height - 40;

        // Центрируем мяч
        this.ball.x = this.canvas.width / 2;
        this.ball.y = this.canvas.height / 2;

        // Добавляем обработчик изменения размера окна
        const resizeObserver = new ResizeObserver(() => {
            const newRect = windowContent.getBoundingClientRect();
            this.canvas.width = newRect.width - 40;
            this.canvas.height = newRect.height - 40;
            
            // Перецентрируем мяч при изменении размера
            if (this.ball.x > this.canvas.width) this.ball.x = this.canvas.width - this.ball.radius;
            if (this.ball.y > this.canvas.height) this.ball.y = this.canvas.height - this.ball.radius;
        });
        resizeObserver.observe(windowContent);

        // Запускаем анимацию
        this.animate();
    }

    animate() {
        if (!this.ctx || !this.canvas) return;

        // Очищаем canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Отрисовка мяча с неоновым эффектом
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
        
        // Добавляем свечение
        this.ctx.shadowColor = this.ball.color;
        this.ctx.shadowBlur = 15;
        this.ctx.fillStyle = this.ball.color;
        this.ctx.fill();
        
        // Сбрасываем тень
        this.ctx.shadowBlur = 0;
        this.ctx.closePath();

        // Отскок от стен с эффектом
        if (this.ball.x + this.ball.radius > this.canvas.width) {
            this.ball.x = this.canvas.width - this.ball.radius;
            this.ball.dx = -this.ball.dx;
            this.createBounceEffect(this.ball.x, this.ball.y);
        }
        if (this.ball.x - this.ball.radius < 0) {
            this.ball.x = this.ball.radius;
            this.ball.dx = -this.ball.dx;
            this.createBounceEffect(this.ball.x, this.ball.y);
        }
        if (this.ball.y + this.ball.radius > this.canvas.height) {
            this.ball.y = this.canvas.height - this.ball.radius;
            this.ball.dy = -this.ball.dy;
            this.createBounceEffect(this.ball.x, this.ball.y);
        }
        if (this.ball.y - this.ball.radius < 0) {
            this.ball.y = this.ball.radius;
            this.ball.dy = -this.ball.dy;
            this.createBounceEffect(this.ball.x, this.ball.y);
        }

        // Движение мяча
        this.ball.x += this.ball.dx;
        this.ball.y += this.ball.dy;

        // Продолжаем анимацию
        requestAnimationFrame(this.animate);
    }

    createBounceEffect(x, y) {
        // Создаем эффект отскока
        this.ctx.beginPath();
        this.ctx.arc(x, y, this.ball.radius + 5, 0, Math.PI * 2);
        this.ctx.strokeStyle = this.ball.color;
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        this.ctx.closePath();
    }
}

// Приложение "Браузер"
class BrowserApp {
    constructor() {
        this.url = 'https://www.google.com';
        this.proxyUrl = 'https://api.allorigins.win/raw?url=';
    }

    create() {
        const content = `
            <div class="browser-toolbar">
                <input type="text" placeholder="Введите URL" value="${this.url}">
                <button id="go-button">Перейти</button>
            </div>
            <div class="browser-content">
                <div class="browser-message">
                    Добро пожаловать в браузер!<br><br>
                    Введите URL сайта в адресную строку и нажмите "Перейти"<br>
                    Примеры: https://www.google.com, https://www.wikipedia.org
                </div>
            </div>
        `;

        // Добавляем обработчик после создания DOM
        setTimeout(() => {
            const goButton = document.getElementById('go-button');
            const input = goButton.parentElement.querySelector('input');
            const content = goButton.parentElement.parentElement.querySelector('.browser-content');

            goButton.addEventListener('click', () => {
                const url = input.value;
                if (!url) {
                    content.innerHTML = '<div class="browser-error">Пожалуйста, введите URL</div>';
                    return;
                }

                content.innerHTML = '<div class="browser-loading">Загрузка...</div>';
                
                fetch(this.proxyUrl + encodeURIComponent(url))
                    .then(response => {
                        if (!response.ok) {
                            throw new Error(`HTTP error! status: ${response.status}`);
                        }
                        return response.text();
                    })
                    .then(html => {
                        content.innerHTML = html;
                    })
                    .catch(error => {
                        content.innerHTML = `<div class="browser-error">
                            Ошибка загрузки: ${error.message}<br><br>
                            Возможные причины:<br>
                            1. Сайт блокирует доступ через прокси<br>
                            2. Неверный URL<br>
                            3. Сайт недоступен<br><br>
                            Попробуйте другой сайт
                        </div>`;
                    });
            });
        }, 0);

        return content;
    }
}

// Приложение "Магазин приложений"
class StoreApp {
    constructor() {
        this.apps = [
            {
                id: 'paint',
                name: 'Paint',
                description: 'Простой графический редактор',
                icon: `<svg viewBox="0 0 24 24" width="48" height="48">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" fill="#ff6b6b"/>
                    <path d="M12 6c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm0 10c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4z" fill="#ff6b6b"/>
                </svg>`,
                installed: false
            },
            {
                id: 'music',
                name: 'Музыкальный плеер',
                description: 'Воспроизведение музыки',
                icon: `<svg viewBox="0 0 24 24" width="48" height="48">
                    <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" fill="#4CAF50"/>
                </svg>`,
                installed: false
            },
            {
                id: 'weather',
                name: 'Погода',
                description: 'Прогноз погоды',
                icon: `<svg viewBox="0 0 24 24" width="48" height="48">
                    <path d="M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zM12 5.5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm-1 4h2v5h-2v-5zm2 8h-2v2h2v-2z" fill="#2196F3"/>
                </svg>`,
                installed: false
            },
            {
                id: 'calendar',
                name: 'Календарь',
                description: 'Планировщик событий',
                icon: `<svg viewBox="0 0 24 24" width="48" height="48">
                    <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zM9 14H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2zm-8 4H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2z" fill="#FF9800"/>
                </svg>`,
                installed: false
            },
            {
                id: 'camera',
                name: 'Камера',
                description: 'Фото и видео',
                icon: `<svg viewBox="0 0 24 24" width="48" height="48">
                    <path d="M12 15c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm0-4c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z" fill="#E91E63"/>
                    <path d="M20 4h-3.17l-1.24-1.35c-.37-.41-.91-.65-1.47-.65H9.88c-.56 0-1.1.24-1.47.65L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V6h4.05l.88-.95c.19-.21.45-.33.72-.33h4.7c.27 0 .53.12.72.33l.88.95H20v12z" fill="#E91E63"/>
                </svg>`,
                installed: false
            },
            {
                id: 'gallery',
                name: 'Галерея',
                description: 'Просмотр изображений',
                icon: `<svg viewBox="0 0 24 24" width="48" height="48">
                    <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" fill="#9C27B0"/>
                </svg>`,
                installed: false
            },
            {
                id: 'notes',
                name: 'Заметки',
                description: 'Создание и управление заметками',
                icon: `<svg viewBox="0 0 24 24" width="48" height="48">
                    <path d="M22 10l-6-6H4c-1.1 0-2 .9-2 2v12.01c0 1.1.9 1.99 2 1.99l16-.01c1.1 0 2-.89 2-1.99v-8zm-7-4.5l5.5 5.5H15V5.5z" fill="#FFC107"/>
                </svg>`,
                installed: false
            },
            {
                id: 'terminal',
                name: 'Терминал',
                description: 'Командная строка',
                icon: `<svg viewBox="0 0 24 24" width="48" height="48">
                    <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V8h16v10zm-2-1h-6v-2h6v2zm0-4H10v-2h8v2z" fill="#00BCD4"/>
                </svg>`,
                installed: false
            }
        ];
    }

    create() {
        const storeContent = document.createElement('div');
        storeContent.className = 'store-content';

        const header = document.createElement('div');
        header.className = 'store-header';
        header.innerHTML = `
            <h2>Магазин приложений</h2>
            <div class="store-search">
                <input type="text" placeholder="Поиск приложений..." id="store-search">
            </div>
        `;
        storeContent.appendChild(header);

        const grid = document.createElement('div');
        grid.className = 'store-grid';

        // Добавляем приложения в сетку
        this.apps.forEach(app => {
            const appElement = document.createElement('div');
            appElement.className = 'store-app';
            appElement.innerHTML = `
                <div class="store-app-icon">${app.icon}</div>
                <div class="store-app-info">
                    <h3>${app.name}</h3>
                    <p>${app.description}</p>
                </div>
                <button class="store-app-button ${app.installed ? 'installed' : ''}" data-app-id="${app.id}">
                    ${app.installed ? 'Удалить' : 'Установить'}
                </button>
            `;

            // Добавляем обработчик для кнопки установки/удаления
            const button = appElement.querySelector('.store-app-button');
            button.addEventListener('click', () => {
                app.installed = !app.installed;
                button.textContent = app.installed ? 'Удалить' : 'Установить';
                button.className = `store-app-button ${app.installed ? 'installed' : ''}`;
                updateDesktopIcons();
            });

            grid.appendChild(appElement);
        });

        storeContent.appendChild(grid);

        // Добавляем обработчик поиска
        const searchInput = document.getElementById('store-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const searchTerm = e.target.value.toLowerCase();
                const appElements = grid.querySelectorAll('.store-app');
                
                appElements.forEach(appElement => {
                    const appName = appElement.querySelector('h3').textContent.toLowerCase();
                    const appDescription = appElement.querySelector('p').textContent.toLowerCase();
                    
                    if (appName.includes(searchTerm) || appDescription.includes(searchTerm)) {
                        appElement.style.display = 'flex';
                    } else {
                        appElement.style.display = 'none';
                    }
                });
            });
        }

        return storeContent;
    }
}

// Функция для обработки установки/удаления приложений
function handleAppInstall(appId, button) {
    const app = window.storeApp.apps.find(a => a.id === appId);
    if (app) {
        app.installed = !app.installed;
        button.textContent = app.installed ? 'Удалить' : 'Установить';
        button.classList.toggle('installed');
        
        // Обновляем иконки на рабочем столе
        updateDesktopIcons();
    }
}

// Функция для обновления иконок на рабочем столе
function updateDesktopIcons() {
    const desktopIcons = document.querySelector('.desktop-icons');
    desktopIcons.innerHTML = '';

    // Константы для сетки
    const ICON_WIDTH = 80;
    const ICON_HEIGHT = 100;
    const PADDING = 20;
    const ICONS_PER_ROW = Math.floor((window.innerWidth - PADDING * 2) / (ICON_WIDTH + PADDING));
    let currentRow = 0;
    let currentCol = 0;

    // Функция для позиционирования иконки
    function positionIcon(icon) {
        const x = PADDING + currentCol * (ICON_WIDTH + PADDING);
        const y = PADDING + currentRow * (ICON_HEIGHT + PADDING);
        icon.style.transform = `translate(${x}px, ${y}px)`;
        
        currentCol++;
        if (currentCol >= ICONS_PER_ROW) {
            currentCol = 0;
            currentRow++;
        }
    }

    // Добавляем базовые приложения
    const baseApps = [
        {
            id: 'ball',
            name: 'Прыгающий мяч',
            icon: `<svg viewBox="0 0 24 24" width="48" height="48">
                <circle cx="12" cy="12" r="10" fill="#00ff00"/>
            </svg>`
        },
        {
            id: 'notepad',
            name: 'Блокнот',
            icon: `<svg viewBox="0 0 24 24" width="48" height="48">
                <rect x="4" y="4" width="16" height="16" fill="#ffffff" stroke="#000000"/>
                <line x1="7" y1="8" x2="17" y2="8" stroke="#000000"/>
                <line x1="7" y1="11" x2="17" y2="11" stroke="#000000"/>
                <line x1="7" y1="14" x2="17" y2="14" stroke="#000000"/>
            </svg>`
        },
        {
            id: 'calculator',
            name: 'Калькулятор',
            icon: `<svg viewBox="0 0 24 24" width="48" height="48">
                <rect x="4" y="4" width="16" height="16" fill="#ffffff" stroke="#000000"/>
                <rect x="6" y="6" width="12" height="4" fill="#e0e0e0"/>
                <circle cx="8" cy="12" r="1" fill="#000000"/>
                <circle cx="12" cy="12" r="1" fill="#000000"/>
                <circle cx="16" cy="12" r="1" fill="#000000"/>
                <circle cx="8" cy="16" r="1" fill="#000000"/>
                <circle cx="12" cy="16" r="1" fill="#000000"/>
                <circle cx="16" cy="16" r="1" fill="#000000"/>
            </svg>`
        },
        {
            id: 'browser',
            name: 'Браузер',
            icon: `<svg viewBox="0 0 24 24" width="48" height="48">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" fill="#4285f4"/>
            </svg>`
        }
    ];

    // Добавляем базовые приложения
    baseApps.forEach(app => {
        const icon = document.createElement('div');
        icon.className = 'icon';
        icon.dataset.app = app.id;
        icon.innerHTML = `
            <div class="app-icon">${app.icon}</div>
            <span>${app.name}</span>
        `;
        icon.onclick = () => launchApp(app.id);
        makeDraggable(icon);
        positionIcon(icon);
        desktopIcons.appendChild(icon);
    });

    // Добавляем установленные приложения из магазина
    if (window.storeApp) {
        const installedApps = window.storeApp.apps.filter(app => app.installed);
        installedApps.forEach(app => {
            const icon = document.createElement('div');
            icon.className = 'icon';
            icon.dataset.app = app.id;
            icon.innerHTML = `
                <div class="app-icon">${app.icon}</div>
                <span>${app.name}</span>
            `;
            icon.onclick = () => launchApp(app.id);
            makeDraggable(icon);
            positionIcon(icon);
            desktopIcons.appendChild(icon);
        });
    }

    // Добавляем сохраненные файлы и папки
    const savedItems = JSON.parse(localStorage.getItem('desktopItems') || '[]');
    savedItems.forEach(item => {
        const icon = document.createElement('div');
        icon.className = `icon ${item.type}`;
        icon.dataset.id = item.id;
        icon.dataset.content = item.content;
        icon.innerHTML = `
            <div class="app-icon">${item.icon}</div>
            <span>${item.name}</span>
        `;
        
        if (item.type === 'folder') {
            icon.ondblclick = () => openFolder(item.name);
        } else if (item.type === 'file') {
            icon.ondblclick = () => {
                const fileName = item.name;
                const content = item.content;
                window.notepadApp = new NotepadApp();
                const notepadWindow = new Window(fileName, notepadApp.create());
                setTimeout(() => {
                    const textarea = document.querySelector('.notepad-content');
                    if (textarea) {
                        textarea.value = content || '';
                    }
                }, 0);
            };
        }
        
        makeDraggable(icon);
        positionIcon(icon);
        desktopIcons.appendChild(icon);
    });
}

// Функция для создания перетаскиваемого элемента
function makeDraggable(element) {
    let isDragging = false;
    let currentX;
    let currentY;
    let initialX;
    let initialY;
    let xOffset = 0;
    let yOffset = 0;
    let zIndex = 1;
    let mouseMoved = false;
    let startTime;

    // Получаем начальную позицию из transform
    const transform = element.style.transform;
    if (transform) {
        const match = transform.match(/translate\((\d+)px,\s*(\d+)px\)/);
        if (match) {
            xOffset = parseInt(match[1]);
            yOffset = parseInt(match[2]);
        }
    }

    element.addEventListener('mousedown', dragStart);
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', dragEnd);

    function dragStart(e) {
        if (e.target.closest('.window')) return;
        
        initialX = e.clientX - xOffset;
        initialY = e.clientY - yOffset;
        mouseMoved = false;
        startTime = Date.now();

        if (e.target === element || element.contains(e.target)) {
            isDragging = true;
            const allIcons = document.querySelectorAll('.icon');
            allIcons.forEach(icon => {
                icon.style.zIndex = '1';
            });
            element.style.zIndex = '1000';
            element.style.position = 'absolute';
            element.style.cursor = 'grabbing';
        }
    }

    function drag(e) {
        if (isDragging) {
            e.preventDefault();
            
            currentX = e.clientX - initialX;
            currentY = e.clientY - initialY;

            // Проверяем, двигалась ли мышь
            if (Math.abs(currentX) > 5 || Math.abs(currentY) > 5) {
                mouseMoved = true;
            }

            xOffset = currentX;
            yOffset = currentY;

            setTranslate(currentX, currentY, element);
        }
    }

    function dragEnd(e) {
        if (!isDragging) return;

        const endTime = Date.now();
        const clickDuration = endTime - startTime;

        // Если мышь не двигалась и клик был коротким - это клик, а не перетаскивание
        if (!mouseMoved && clickDuration < 200) {
            if (element.dataset.app) {
                launchApp(element.dataset.app);
            } else if (element.classList.contains('file')) {
                const fileName = element.querySelector('span').textContent;
                const content = element.dataset.content;
                window.notepadApp = new NotepadApp();
                const notepadWindow = new Window(fileName, notepadApp.create());
                setTimeout(() => {
                    const textarea = document.querySelector('.notepad-content');
                    if (textarea) {
                        textarea.value = content || '';
                    }
                }, 0);
            } else if (element.classList.contains('folder')) {
                openFolder(element.querySelector('span').textContent);
            }
        }

        initialX = currentX;
        initialY = currentY;
        isDragging = false;
        element.style.cursor = 'pointer';
        element.style.zIndex = '1';

        // Проверяем, находится ли элемент над папкой
        const folders = document.querySelectorAll('.icon.folder');
        folders.forEach(folder => {
            const folderRect = folder.getBoundingClientRect();
            const elementRect = element.getBoundingClientRect();

            if (isOverlapping(elementRect, folderRect)) {
                moveToFolder(element, folder);
            }
        });

        // Сохраняем новую позицию
        saveDesktopItems();
    }

    function setTranslate(xPos, yPos, el) {
        el.style.transform = `translate(${xPos}px, ${yPos}px)`;
    }

    // Добавляем контекстное меню для файлов
    if (element.classList.contains('file')) {
        element.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const fileMenu = document.createElement('div');
            fileMenu.className = 'context-menu';
            fileMenu.innerHTML = `
                <div class="context-menu-item" id="open-file">Открыть</div>
                <div class="context-menu-item" id="download-file">Скачать</div>
                <div class="context-menu-item" id="rename-file">Переименовать</div>
                <div class="context-menu-item" id="delete-file">Удалить</div>
            `;
            fileMenu.style.left = e.pageX + 'px';
            fileMenu.style.top = e.pageY + 'px';
            document.body.appendChild(fileMenu);

            // Обработчики для контекстного меню файла
            document.getElementById('open-file').addEventListener('click', () => {
                const fileName = element.querySelector('span').textContent;
                const content = element.dataset.content;
                const notepadWindow = new Window(fileName, notepadApp.create());
                setTimeout(() => {
                    const textarea = document.querySelector('.notepad-content');
                    textarea.value = content;
                }, 0);
                fileMenu.remove();
            });

            document.getElementById('download-file').addEventListener('click', () => {
                const fileName = element.querySelector('span').textContent;
                const content = element.dataset.content;
                const blob = new Blob([content], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = fileName;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
                fileMenu.remove();
            });

            document.getElementById('rename-file').addEventListener('click', () => {
                const oldName = element.querySelector('span').textContent;
                const newName = prompt('Введите новое название файла:', oldName);
                if (newName) {
                    element.querySelector('span').textContent = newName;
                    saveDesktopItems();
                }
                fileMenu.remove();
            });

            document.getElementById('delete-file').addEventListener('click', () => {
                if (confirm('Вы уверены, что хотите удалить этот файл?')) {
                    element.remove();
                    saveDesktopItems();
                }
                fileMenu.remove();
            });

            // Закрытие меню при клике вне его
            document.addEventListener('click', () => fileMenu.remove(), { once: true });
        });
    }
}

// Функция для проверки пересечения элементов
function isOverlapping(rect1, rect2) {
    return !(rect1.right < rect2.left || 
             rect1.left > rect2.right || 
             rect1.bottom < rect2.top || 
             rect1.top > rect2.bottom);
}

// Функция для перемещения элемента в папку
function moveToFolder(element, folder) {
    const folderName = folder.querySelector('span').textContent;
    const itemName = element.querySelector('span').textContent;
    const itemType = element.classList.contains('folder') ? 'folder' : 'file';
    const itemId = element.dataset.id || Date.now().toString();
    const itemIcon = element.querySelector('.app-icon').innerHTML;
    const itemContent = element.dataset.content;

    // Создаем элемент в папке
    const folderContent = document.querySelector('.folder-items');
    if (folderContent) {
        const folderItem = document.createElement('div');
        folderItem.className = `folder-item ${itemType}`;
        folderItem.dataset.id = itemId;
        folderItem.innerHTML = `
            <div class="folder-item-icon">${itemIcon}</div>
            <div class="folder-item-name">${itemName}</div>
        `;
        folderContent.appendChild(folderItem);
    }

    // Удаляем элемент с рабочего стола
    element.remove();

    // Сохраняем изменения
    saveDesktopItems();
}

// Функция для сохранения элементов рабочего стола
function saveDesktopItems() {
    const desktopIcons = document.querySelector('.desktop-icons');
    const items = Array.from(desktopIcons.children)
        .filter(icon => !icon.dataset.app) // Исключаем приложения
        .map(icon => {
            const item = {
                id: icon.dataset.id || Date.now().toString(),
                name: icon.querySelector('span').textContent,
                type: icon.classList.contains('folder') ? 'folder' : 'file',
                icon: icon.querySelector('.app-icon').innerHTML,
                content: icon.dataset.content,
                position: {
                    x: parseInt(icon.style.transform.match(/translate\((\d+)px/)?.[1] || 0),
                    y: parseInt(icon.style.transform.match(/translate\(\d+px,\s*(\d+)px/)?.[1] || 0)
                }
            };
            return item;
        });
    localStorage.setItem('desktopItems', JSON.stringify(items));
}

// Обновляем функцию создания новой папки
function createNewFolder() {
    const folderName = prompt('Введите название папки:');
    if (folderName) {
        const desktopIcons = document.querySelector('.desktop-icons');
        const folderIcon = document.createElement('div');
        folderIcon.className = 'icon folder';
        folderIcon.dataset.id = Date.now().toString();
        folderIcon.innerHTML = `
            <div class="app-icon">
                <svg viewBox="0 0 24 24" width="48" height="48">
                    <path d="M20 6h-8l-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V6h5.17l2 2H20v10z" fill="#ffd700"/>
                </svg>
            </div>
            <span>${folderName}</span>
        `;
        
        // Добавляем контекстное меню для папки
        folderIcon.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const folderMenu = document.createElement('div');
            folderMenu.className = 'context-menu';
            folderMenu.innerHTML = `
                <div class="context-menu-item" id="rename-folder">Переименовать</div>
                <div class="context-menu-item" id="delete-folder">Удалить</div>
            `;
            folderMenu.style.left = e.pageX + 'px';
            folderMenu.style.top = e.pageY + 'px';
            document.body.appendChild(folderMenu);

            document.getElementById('rename-folder').addEventListener('click', () => {
                const newName = prompt('Введите новое название папки:', folderName);
                if (newName) {
                    folderIcon.querySelector('span').textContent = newName;
                    saveDesktopItems();
                }
                folderMenu.remove();
            });

            document.getElementById('delete-folder').addEventListener('click', () => {
                if (confirm('Вы уверены, что хотите удалить эту папку?')) {
                    folderIcon.remove();
                    saveDesktopItems();
                }
                folderMenu.remove();
            });

            document.addEventListener('click', () => folderMenu.remove(), { once: true });
        });

        folderIcon.ondblclick = () => openFolder(folderName);
        makeDraggable(folderIcon);
        desktopIcons.appendChild(folderIcon);
        saveDesktopItems();
    }
}

// Обновляем функцию открытия папки
function openFolder(folderName) {
    const folderWindow = new Window(folderName, `
        <div class="folder-content">
            <div class="folder-toolbar">
                <button onclick="createNewFile('${folderName}')">Новый файл</button>
                <button onclick="createNewSubfolder('${folderName}')">Новая папка</button>
            </div>
            <div class="folder-items"></div>
        </div>
    `);

    // Загружаем содержимое папки
    const folderItems = document.querySelector('.folder-items');
    const savedItems = JSON.parse(localStorage.getItem('desktopItems') || '[]');
    const folderContents = savedItems.filter(item => item.folder === folderName);

    folderContents.forEach(item => {
        const folderItem = document.createElement('div');
        folderItem.className = `folder-item ${item.type}`;
        folderItem.dataset.id = item.id;
        folderItem.innerHTML = `
            <div class="folder-item-icon">${item.icon}</div>
            <div class="folder-item-name">${item.name}</div>
        `;
        folderItems.appendChild(folderItem);
    });
}

// Приложение "Блокнот"
class NotepadApp {
    constructor() {
        this.content = '';
    }

    create() {
        return `
            <div class="notepad-toolbar">
                <button onclick="notepadApp.saveFile()">Сохранить</button>
                <button onclick="notepadApp.saveAsFile()">Сохранить как...</button>
            </div>
            <textarea class="notepad-content" style="width: 100%; height: calc(100% - 40px); border: none; resize: none; padding: 10px;"></textarea>
        `;
    }

    saveFile() {
        const textarea = document.querySelector('.notepad-content');
        const content = textarea.value;
        const fileName = prompt('Введите название файла:', 'Новый документ.txt');
        
        if (fileName) {
            const desktopIcons = document.querySelector('.desktop-icons');
            const fileIcon = document.createElement('div');
            fileIcon.className = 'icon file';
            fileIcon.dataset.id = Date.now().toString();
            fileIcon.dataset.content = content; // Сохраняем содержимое файла
            fileIcon.innerHTML = `
                <div class="app-icon">
                    <svg viewBox="0 0 24 24" width="48" height="48">
                        <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zM6 20V4h7v5h5v11H6z" fill="#2196f3"/>
                    </svg>
                </div>
                <span>${fileName}</span>
            `;

            // Добавляем обработчик двойного клика
            fileIcon.ondblclick = () => {
                const notepadWindow = new Window(fileName, this.create());
                setTimeout(() => {
                    const textarea = document.querySelector('.notepad-content');
                    if (textarea) {
                        textarea.value = content;
                    }
                }, 0);
            };

            makeDraggable(fileIcon);
            desktopIcons.appendChild(fileIcon);
            saveDesktopItems();
        }
    }

    saveAsFile() {
        this.saveFile();
    }
}

// Приложение "Рисовалка"
class PaintApp {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.isDrawing = false;
        this.lastX = 0;
        this.lastY = 0;
        this.color = '#000000';
        this.lineWidth = 2;
    }

    create() {
        return `
            <div class="paint-toolbar">
                <input type="color" id="color-picker" value="${this.color}">
                <input type="range" id="brush-size" min="1" max="20" value="${this.lineWidth}">
                <button onclick="paintApp.clearCanvas()">Очистить</button>
                <button onclick="paintApp.saveImage()">Сохранить</button>
            </div>
            <canvas id="paint-canvas" width="800" height="600" style="border: 1px solid #ccc;"></canvas>
        `;
    }

    init() {
        this.canvas = document.getElementById('paint-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';

        this.canvas.addEventListener('mousedown', this.startDrawing.bind(this));
        this.canvas.addEventListener('mousemove', this.draw.bind(this));
        this.canvas.addEventListener('mouseup', this.stopDrawing.bind(this));
        this.canvas.addEventListener('mouseout', this.stopDrawing.bind(this));

        document.getElementById('color-picker').addEventListener('change', (e) => {
            this.color = e.target.value;
        });

        document.getElementById('brush-size').addEventListener('change', (e) => {
            this.lineWidth = e.target.value;
        });
    }

    startDrawing(e) {
        this.isDrawing = true;
        [this.lastX, this.lastY] = [e.offsetX, e.offsetY];
    }

    draw(e) {
        if (!this.isDrawing) return;
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(e.offsetX, e.offsetY);
        this.ctx.strokeStyle = this.color;
        this.ctx.lineWidth = this.lineWidth;
        this.ctx.stroke();
        [this.lastX, this.lastY] = [e.offsetX, e.offsetY];
    }

    stopDrawing() {
        this.isDrawing = false;
    }

    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    saveImage() {
        const link = document.createElement('a');
        link.download = 'рисунок.png';
        link.href = this.canvas.toDataURL();
        link.click();
    }
}

// Приложение "Музыкальный плеер"
class MusicPlayerApp {
    constructor() {
        this.playlist = [];
        this.currentTrack = 0;
    }

    create() {
        return `
            <div class="music-player">
                <div class="music-info">
                    <h3>Музыкальный плеер</h3>
                    <p>Добавьте музыку через меню "Файлы"</p>
                </div>
                <div class="music-controls">
                    <button onclick="musicPlayerApp.prevTrack()">⏮</button>
                    <button onclick="musicPlayerApp.togglePlay()">▶</button>
                    <button onclick="musicPlayerApp.nextTrack()">⏭</button>
                </div>
                <div class="music-progress">
                    <input type="range" min="0" max="100" value="0" class="progress-bar">
                </div>
                <div class="music-volume">
                    <span>🔈</span>
                    <input type="range" min="0" max="100" value="100" class="volume-bar">
                </div>
            </div>
        `;
    }

    togglePlay() {
        const button = document.querySelector('.music-controls button:nth-child(2)');
        button.textContent = button.textContent === '▶' ? '⏸' : '▶';
    }

    prevTrack() {
        this.currentTrack = (this.currentTrack - 1 + this.playlist.length) % this.playlist.length;
    }

    nextTrack() {
        this.currentTrack = (this.currentTrack + 1) % this.playlist.length;
    }
}

// Приложение "Погода"
class WeatherApp {
    constructor() {
        this.apiKey = 'YOUR_API_KEY'; // Замените на ваш API ключ от OpenWeatherMap
    }

    create() {
        return `
            <div class="weather-app">
                <div class="weather-search">
                    <input type="text" placeholder="Введите город" id="city-input">
                    <button onclick="weatherApp.getWeather()">Поиск</button>
                </div>
                <div class="weather-info">
                    <div class="weather-main">
                        <h2>Погода</h2>
                        <p>Введите название города для получения прогноза погоды</p>
                    </div>
                </div>
            </div>
        `;
    }

    async getWeather() {
        const city = document.getElementById('city-input').value;
        if (!city) {
            alert('Пожалуйста, введите название города');
            return;
        }

        const weatherInfo = document.querySelector('.weather-info');
        weatherInfo.innerHTML = '<div class="weather-loading">Загрузка...</div>';

        try {
            // Используем бесплатный API для демонстрации
            const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${this.apiKey}&units=metric&lang=ru`);
            
            if (!response.ok) {
                throw new Error(`Ошибка HTTP: ${response.status}`);
            }

            const data = await response.json();

            if (data.cod === '404') {
                throw new Error('Город не найден');
            }

            const weatherIcon = data.weather[0].icon;
            const iconUrl = `https://openweathermap.org/img/wn/${weatherIcon}@2x.png`;

            weatherInfo.innerHTML = `
                <div class="weather-main">
                    <h2>${data.name}</h2>
                    <img src="${iconUrl}" alt="${data.weather[0].description}" class="weather-icon">
                    <div class="weather-temp">${Math.round(data.main.temp)}°C</div>
                    <div class="weather-desc">${data.weather[0].description}</div>
                    <div class="weather-details">
                        <p>Ощущается как: ${Math.round(data.main.feels_like)}°C</p>
                        <p>Влажность: ${data.main.humidity}%</p>
                        <p>Ветер: ${data.wind.speed} м/с</p>
                        <p>Давление: ${Math.round(data.main.pressure * 0.750062)} мм рт.ст.</p>
                    </div>
                </div>
            `;
        } catch (error) {
            weatherInfo.innerHTML = `
                <div class="weather-error">
                    <h3>Ошибка</h3>
                    <p>${error.message}</p>
                    <p>Пожалуйста, проверьте:</p>
                    <ul>
                        <li>Правильность написания названия города</li>
                        <li>Подключение к интернету</li>
                        <li>Попробуйте позже</li>
                    </ul>
                </div>
            `;
        }
    }
}

// Приложение "Календарь"
class CalendarApp {
    constructor() {
        this.date = new Date();
    }

    create() {
        return `
            <div class="calendar-app">
                <div class="calendar-header">
                    <button onclick="calendarApp.prevMonth()">←</button>
                    <h2>${this.getMonthName()} ${this.date.getFullYear()}</h2>
                    <button onclick="calendarApp.nextMonth()">→</button>
                </div>
                <div class="calendar-grid">
                    <div class="calendar-weekdays">
                        <div>Пн</div>
                        <div>Вт</div>
                        <div>Ср</div>
                        <div>Чт</div>
                        <div>Пт</div>
                        <div>Сб</div>
                        <div>Вс</div>
                    </div>
                    <div class="calendar-days">
                        ${this.generateCalendarDays()}
                    </div>
                </div>
            </div>
        `;
    }

    getMonthName() {
        const months = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 
                       'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
        return months[this.date.getMonth()];
    }

    generateCalendarDays() {
        const year = this.date.getFullYear();
        const month = this.date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const days = [];

        // Добавляем пустые ячейки для выравнивания
        for (let i = 0; i < firstDay.getDay() - 1; i++) {
            days.push('<div class="calendar-day empty"></div>');
        }

        // Добавляем дни месяца
        for (let i = 1; i <= lastDay.getDate(); i++) {
            const isToday = i === new Date().getDate() && 
                           month === new Date().getMonth() && 
                           year === new Date().getFullYear();
            days.push(`
                <div class="calendar-day ${isToday ? 'today' : ''}" onclick="calendarApp.selectDate(${i})">
                    ${i}
                </div>
            `);
        }

        return days.join('');
    }

    prevMonth() {
        this.date.setMonth(this.date.getMonth() - 1);
        this.updateCalendar();
    }

    nextMonth() {
        this.date.setMonth(this.date.getMonth() + 1);
        this.updateCalendar();
    }

    selectDate(day) {
        const selectedDate = new Date(this.date.getFullYear(), this.date.getMonth(), day);
        alert(`Выбрана дата: ${selectedDate.toLocaleDateString()}`);
    }

    updateCalendar() {
        const calendarContent = document.querySelector('.calendar-app');
        if (calendarContent) {
            calendarContent.innerHTML = this.create();
        }
    }
}

// Приложение "Камера"
class CameraApp {
    constructor() {
        this.stream = null;
    }

    create() {
        return `
            <div class="camera-app">
                <video id="camera-preview" autoplay playsinline></video>
                <div class="camera-controls">
                    <button onclick="cameraApp.takePhoto()">Сделать фото</button>
                    <button onclick="cameraApp.toggleCamera()">Включить/Выключить</button>
                </div>
                <canvas id="camera-canvas" style="display: none;"></canvas>
            </div>
        `;
    }

    async init() {
        try {
            this.stream = await navigator.mediaDevices.getUserMedia({ video: true });
            const video = document.getElementById('camera-preview');
            video.srcObject = this.stream;
        } catch (error) {
            alert('Ошибка доступа к камере');
        }
    }

    takePhoto() {
        const video = document.getElementById('camera-preview');
        const canvas = document.getElementById('camera-canvas');
        const context = canvas.getContext('2d');

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        const link = document.createElement('a');
        link.download = 'фото.png';
        link.href = canvas.toDataURL();
        link.click();
    }

    toggleCamera() {
        const video = document.getElementById('camera-preview');
        if (video.srcObject) {
            video.srcObject.getTracks().forEach(track => track.stop());
            video.srcObject = null;
        } else {
            this.init();
        }
    }
}

// Приложение "Галерея"
class GalleryApp {
    constructor() {
        this.images = [];
    }

    create() {
        return `
            <div class="gallery-app">
                <div class="gallery-toolbar">
                    <button onclick="galleryApp.uploadImage()">Загрузить изображение</button>
                </div>
                <div class="gallery-grid">
                    ${this.images.map((image, index) => `
                        <div class="gallery-item" onclick="galleryApp.showImage(${index})">
                            <img src="${image}" alt="Изображение ${index + 1}">
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    uploadImage() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    this.images.push(e.target.result);
                    this.updateGallery();
                };
                reader.readAsDataURL(file);
            }
        };
        input.click();
    }

    showImage(index) {
        const image = this.images[index];
        const window = new Window('Просмотр изображения', `
            <div class="gallery-viewer">
                <img src="${image}" alt="Изображение ${index + 1}">
            </div>
        `);
    }

    updateGallery() {
        const galleryContent = document.querySelector('.gallery-grid');
        if (galleryContent) {
            galleryContent.innerHTML = this.images.map((image, index) => `
                <div class="gallery-item" onclick="galleryApp.showImage(${index})">
                    <img src="${image}" alt="Изображение ${index + 1}">
                </div>
            `).join('');
        }
    }
}

// Приложение "Заметки"
class NotesApp {
    constructor() {
        this.notes = JSON.parse(localStorage.getItem('notes') || '[]');
    }

    create() {
        return `
            <div class="notes-app">
                <div class="notes-toolbar">
                    <button onclick="notesApp.addNote()">Новая заметка</button>
                </div>
                <div class="notes-list">
                    ${this.notes.map((note, index) => `
                        <div class="note-item">
                            <div class="note-header">
                                <input type="text" value="${note.title}" onchange="notesApp.updateNoteTitle(${index}, this.value)">
                                <button onclick="notesApp.deleteNote(${index})">×</button>
                            </div>
                            <textarea onchange="notesApp.updateNoteContent(${index}, this.value)">${note.content}</textarea>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    addNote() {
        this.notes.push({ title: 'Новая заметка', content: '' });
        this.saveNotes();
        this.updateNotes();
    }

    updateNoteTitle(index, title) {
        this.notes[index].title = title;
        this.saveNotes();
    }

    updateNoteContent(index, content) {
        this.notes[index].content = content;
        this.saveNotes();
    }

    deleteNote(index) {
        this.notes.splice(index, 1);
        this.saveNotes();
        this.updateNotes();
    }

    saveNotes() {
        localStorage.setItem('notes', JSON.stringify(this.notes));
    }

    updateNotes() {
        const notesContent = document.querySelector('.notes-list');
        if (notesContent) {
            notesContent.innerHTML = this.notes.map((note, index) => `
                <div class="note-item">
                    <div class="note-header">
                        <input type="text" value="${note.title}" onchange="notesApp.updateNoteTitle(${index}, this.value)">
                        <button onclick="notesApp.deleteNote(${index})">×</button>
                    </div>
                    <textarea onchange="notesApp.updateNoteContent(${index}, this.value)">${note.content}</textarea>
                </div>
            `).join('');
        }
    }
}

// Приложение "Настройки"
class SettingsApp {
    constructor() {
        this.settings = JSON.parse(localStorage.getItem('settings') || '{}');
    }

    create() {
        return `
            <div class="settings-app">
                <div class="settings-section">
                    <h3>Внешний вид</h3>
                    <div class="setting-item">
                        <label>Тема оформления</label>
                        <select onchange="settingsApp.updateTheme(this.value)">
                            <option value="light" ${this.settings.theme === 'light' ? 'selected' : ''}>Светлая</option>
                            <option value="dark" ${this.settings.theme === 'dark' ? 'selected' : ''}>Темная</option>
                        </select>
                    </div>
                </div>
                <div class="settings-section">
                    <h3>Система</h3>
                    <div class="setting-item">
                        <label>Автозапуск</label>
                        <input type="checkbox" ${this.settings.autostart ? 'checked' : ''} 
                               onchange="settingsApp.updateAutostart(this.checked)">
                    </div>
                </div>
            </div>
        `;
    }

    updateTheme(theme) {
        this.settings.theme = theme;
        this.saveSettings();
        document.body.className = theme;
    }

    updateAutostart(autostart) {
        this.settings.autostart = autostart;
        this.saveSettings();
    }

    saveSettings() {
        localStorage.setItem('settings', JSON.stringify(this.settings));
    }
}

// Приложение "Терминал"
class TerminalApp {
    constructor() {
        this.history = [];
        this.currentLine = '';
    }

    create() {
        return `
            <div class="terminal-app">
                <div class="terminal-output"></div>
                <div class="terminal-input">
                    <span class="prompt">$</span>
                    <input type="text" autofocus>
                </div>
            </div>
        `;
    }

    init() {
        const input = document.querySelector('.terminal-input input');
        const output = document.querySelector('.terminal-output');

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const command = input.value;
                this.executeCommand(command);
                input.value = '';
            }
        });
    }

    executeCommand(command) {
        const output = document.querySelector('.terminal-output');
        output.innerHTML += `<div class="command">$ ${command}</div>`;

        let response = '';
        switch (command.toLowerCase()) {
            case 'help':
                response = 'Доступные команды: help, clear, date, echo';
                break;
            case 'clear':
                output.innerHTML = '';
                return;
            case 'date':
                response = new Date().toLocaleString();
                break;
            case 'echo':
                response = command.slice(5);
                break;
            default:
                response = `Команда не найдена: ${command}`;
        }

        output.innerHTML += `<div class="response">${response}</div>`;
        output.scrollTop = output.scrollHeight;
    }
}

// Приложение "Файлы"
class FilesApp {
    constructor() {
        this.currentPath = '/';
        this.files = [];
    }

    create() {
        return `
            <div class="files-app">
                <div class="files-toolbar">
                    <button onclick="filesApp.createFolder()">Новая папка</button>
                    <button onclick="filesApp.uploadFile()">Загрузить файл</button>
                </div>
                <div class="files-path">
                    <span>${this.currentPath}</span>
                </div>
                <div class="files-grid">
                    ${this.files.map(file => `
                        <div class="file-item ${file.type}">
                            <div class="file-icon">${this.getFileIcon(file)}</div>
                            <div class="file-name">${file.name}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    getFileIcon(file) {
        if (file.type === 'folder') {
            return `<svg viewBox="0 0 24 24" width="24" height="24">
                <path d="M20 6h-8l-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2z" fill="#ffd700"/>
            </svg>`;
        }
        return `<svg viewBox="0 0 24 24" width="24" height="24">
            <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zM6 20V4h7v5h5v11H6z" fill="#2196f3"/>
        </svg>`;
    }

    createFolder() {
        const name = prompt('Введите название папки:');
        if (name) {
            this.files.push({ name, type: 'folder' });
            this.updateFiles();
        }
    }

    uploadFile() {
        const input = document.createElement('input');
        input.type = 'file';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                this.files.push({ name: file.name, type: 'file' });
                this.updateFiles();
            }
        };
        input.click();
    }

    updateFiles() {
        const filesContent = document.querySelector('.files-grid');
        if (filesContent) {
            filesContent.innerHTML = this.files.map(file => `
                <div class="file-item ${file.type}">
                    <div class="file-icon">${this.getFileIcon(file)}</div>
                    <div class="file-name">${file.name}</div>
                </div>
            `).join('');
        }
    }
}

// Приложение "Калькулятор"
class CalculatorApp {
    constructor() {
        this.currentValue = '0';
        this.previousValue = null;
        this.operation = null;
        this.shouldResetDisplay = false;
    }

    create() {
        return `
            <div class="calculator">
                <div class="calculator-display">
                    <input type="text" readonly value="0" id="calc-display">
                </div>
                <div class="calculator-buttons">
                    <button class="calc-btn operator" onclick="calculatorApp.clear()">C</button>
                    <button class="calc-btn operator" onclick="calculatorApp.backspace()">⌫</button>
                    <button class="calc-btn operator" onclick="calculatorApp.percent()">%</button>
                    <button class="calc-btn operator" onclick="calculatorApp.setOperation('/')">÷</button>
                    
                    <button class="calc-btn" onclick="calculatorApp.appendNumber('7')">7</button>
                    <button class="calc-btn" onclick="calculatorApp.appendNumber('8')">8</button>
                    <button class="calc-btn" onclick="calculatorApp.appendNumber('9')">9</button>
                    <button class="calc-btn operator" onclick="calculatorApp.setOperation('*')">×</button>
                    
                    <button class="calc-btn" onclick="calculatorApp.appendNumber('4')">4</button>
                    <button class="calc-btn" onclick="calculatorApp.appendNumber('5')">5</button>
                    <button class="calc-btn" onclick="calculatorApp.appendNumber('6')">6</button>
                    <button class="calc-btn operator" onclick="calculatorApp.setOperation('-')">-</button>
                    
                    <button class="calc-btn" onclick="calculatorApp.appendNumber('1')">1</button>
                    <button class="calc-btn" onclick="calculatorApp.appendNumber('2')">2</button>
                    <button class="calc-btn" onclick="calculatorApp.appendNumber('3')">3</button>
                    <button class="calc-btn operator" onclick="calculatorApp.setOperation('+')">+</button>
                    
                    <button class="calc-btn" onclick="calculatorApp.appendNumber('0')">0</button>
                    <button class="calc-btn" onclick="calculatorApp.appendDecimal()">.</button>
                    <button class="calc-btn equals" onclick="calculatorApp.calculate()">=</button>
                </div>
            </div>
        `;
    }

    updateDisplay() {
        const display = document.getElementById('calc-display');
        if (display) {
            display.value = this.currentValue;
        }
    }

    appendNumber(number) {
        if (this.shouldResetDisplay) {
            this.currentValue = number;
            this.shouldResetDisplay = false;
        } else {
            this.currentValue = this.currentValue === '0' ? number : this.currentValue + number;
        }
        this.updateDisplay();
    }

    appendDecimal() {
        if (this.shouldResetDisplay) {
            this.currentValue = '0.';
            this.shouldResetDisplay = false;
        } else if (!this.currentValue.includes('.')) {
            this.currentValue += '.';
        }
        this.updateDisplay();
    }

    setOperation(operation) {
        if (this.previousValue !== null) {
            this.calculate();
        }
        this.previousValue = parseFloat(this.currentValue);
        this.operation = operation;
        this.shouldResetDisplay = true;
    }

    calculate() {
        if (this.previousValue === null || this.operation === null) return;

        const current = parseFloat(this.currentValue);
        let result;

        switch (this.operation) {
            case '+':
                result = this.previousValue + current;
                break;
            case '-':
                result = this.previousValue - current;
                break;
            case '*':
                result = this.previousValue * current;
                break;
            case '/':
                if (current === 0) {
                    result = 'Ошибка';
                } else {
                    result = this.previousValue / current;
                }
                break;
        }

        this.currentValue = result.toString();
        this.previousValue = null;
        this.operation = null;
        this.shouldResetDisplay = true;
        this.updateDisplay();
    }

    clear() {
        this.currentValue = '0';
        this.previousValue = null;
        this.operation = null;
        this.shouldResetDisplay = false;
        this.updateDisplay();
    }

    backspace() {
        if (this.currentValue.length > 1) {
            this.currentValue = this.currentValue.slice(0, -1);
        } else {
            this.currentValue = '0';
        }
        this.updateDisplay();
    }

    percent() {
        this.currentValue = (parseFloat(this.currentValue) / 100).toString();
        this.updateDisplay();
    }
}

// Обновляем функцию запуска приложений
function launchApp(appId) {
    // Увеличиваем z-index для всех окон
    const allWindows = document.querySelectorAll('.window');
    allWindows.forEach(window => {
        window.style.zIndex = '100';
    });

    switch (appId) {
        case 'ball':
            const ballApp = new BallApp();
            const ballWindow = new Window('Прыгающий мяч', ballApp.create());
            ballWindow.element.style.zIndex = '1000';
            setTimeout(() => {
                ballApp.init();
            }, 100);
            break;
        case 'notepad':
            window.notepadApp = new NotepadApp();
            const notepadWindow = new Window('Блокнот', notepadApp.create());
            notepadWindow.element.style.zIndex = '1000';
            break;
        case 'calculator':
            window.calculatorApp = new CalculatorApp();
            const calculatorWindow = new Window('Калькулятор', calculatorApp.create());
            calculatorWindow.element.style.zIndex = '1000';
            break;
        case 'browser':
            const browserApp = new BrowserApp();
            const browserWindow = new Window('Браузер', browserApp.create());
            browserWindow.element.style.zIndex = '1000';
            break;
        case 'paint':
            window.paintApp = new PaintApp();
            const paintWindow = new Window('Paint', paintApp.create());
            paintWindow.element.style.zIndex = '1000';
            setTimeout(() => {
                paintApp.init();
            }, 100);
            break;
        case 'calendar':
            window.calendarApp = new CalendarApp();
            const calendarWindow = new Window('Календарь', calendarApp.create());
            calendarWindow.element.style.zIndex = '1000';
            break;
        case 'notes':
            window.notesApp = new NotesApp();
            const notesWindow = new Window('Заметки', notesApp.create());
            notesWindow.element.style.zIndex = '1000';
            break;
        case 'terminal':
            window.terminalApp = new TerminalApp();
            const terminalWindow = new Window('Терминал', terminalApp.create());
            terminalWindow.element.style.zIndex = '1000';
            setTimeout(() => {
                terminalApp.init();
            }, 100);
            break;
    }
} 