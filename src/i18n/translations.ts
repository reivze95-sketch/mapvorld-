import { LanguageCode } from '../types/geo';

export interface TranslationStrings {
  brand: string;
  nav: {
    search: string;
    popular: string;
    saved: string;
    measure: string;
    worldMap: string;
  };
  search: {
    placeholder: string;
    button: string;
    clear: string;
    searching: string;
    emptyInputError: string;
    noResultsTitle: string;
    noResultsHint: string;
    networkErrorTitle: string;
    networkErrorHint: string;
    rateLimitError: string;
    retry: string;
    resultsCount: string;
    quickExamplesLabel: string;
    examples: string[];
    initialPromptTitle: string;
    initialPromptBody: string;
  };
  place: {
    backToResults: string;
    coordinates: string;
    latitude: string;
    longitude: string;
    copyCoords: string;
    copied: string;
    country: string;
    region: string;
    city: string;
    street: string;
    postcode: string;
    category: string;
    population: string;
    elevation: string;
    savePlace: string;
    savedPlace: string;
    focusOnMap: string;
    returnToWorld: string;
    inspectingPoint: string;
    unknownLocation: string;
  };
  popular: {
    title: string;
    subtitle: string;
    populationShort: string;
  };
  saved: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyBody: string;
    remove: string;
    clearAll: string;
  };
  measure: {
    title: string;
    subtitle: string;
    activeBanner: string;
    totalDistance: string;
    pointsCount: string;
    undo: string;
    clear: string;
    startMeasuring: string;
    stopMeasuring: string;
    hint: string;
    km: string;
    mi: string;
  };
  map: {
    standardMode: string;
    satelliteMode: string;
    labelsOverlay: string;
    zoomIn: string;
    zoomOut: string;
    worldView: string;
    myLocation: string;
    locating: string;
    locationDenied: string;
    locationUnavailable: string;
    cursorLabel: string;
    zoomLabel: string;
    clickHint: string;
    openPanel: string;
    closePanel: string;
  };
}

export const translations: Record<LanguageCode, TranslationStrings> = {
  ru: {
    brand: 'MAPWORLD',
    nav: {
      search: 'Поиск',
      popular: 'Города',
      saved: 'Избранное',
      measure: 'Линейка',
      worldMap: 'Карта мира',
    },
    search: {
      placeholder: 'Страна, город, улица или место...',
      button: 'Найти',
      clear: 'Очистить',
      searching: 'Поиск локаций...',
      emptyInputError: 'Введите название страны, города, улицы или достопримечательности.',
      noResultsTitle: 'Ничего не найдено',
      noResultsHint: 'Проверьте написание или попробуйте другой запрос (например: Paris, Tashkent, Tokyo).',
      networkErrorTitle: 'Ошибка подключения',
      networkErrorHint: 'Не удалось связаться с сервисом геокодирования. Проверьте интернет и повторите попытку.',
      rateLimitError: 'Слишком частые запросы. Подождите секунду и попробуйте снова.',
      retry: 'Повторить',
      resultsCount: 'Результаты поиска',
      quickExamplesLabel: 'Попробуйте найти',
      examples: ['Paris', 'Tashkent', 'Samarkand', 'Eiffel Tower', 'Tokyo'],
      initialPromptTitle: 'Исследуйте любую точку Земли',
      initialPromptBody: 'Найдите страну, город, улицу или нажмите на любое место на карте, чтобы узнать точные координаты.',
    },
    place: {
      backToResults: 'К результатам',
      coordinates: 'Координаты',
      latitude: 'Широта',
      longitude: 'Долгота',
      copyCoords: 'Копировать',
      copied: 'Скопировано',
      country: 'Страна',
      region: 'Регион',
      city: 'Населённый пункт',
      street: 'Улица',
      postcode: 'Индекс',
      category: 'Категория',
      population: 'Население',
      elevation: 'Высота',
      savePlace: 'Сохранить место',
      savedPlace: 'В избранном',
      focusOnMap: 'Приблизить',
      returnToWorld: 'Карта мира',
      inspectingPoint: 'Выбранная точка на карте',
      unknownLocation: 'Неизвестная область',
    },
    popular: {
      title: 'Популярные города',
      subtitle: 'Быстрый переход к ключевым городам мира',
      populationShort: 'Население',
    },
    saved: {
      title: 'Сохранённые места',
      subtitle: 'Ваши закладки хранятся локально в браузере',
      emptyTitle: 'Пока нет сохранённых мест',
      emptyBody: 'Найдите локацию через поиск или выберите точку на карте и нажмите «Сохранить место».',
      remove: 'Удалить',
      clearAll: 'Очистить все',
    },
    measure: {
      title: 'Измерение расстояний',
      subtitle: 'Кликайте по карте, чтобы проложить маршрут и измерить дистанцию',
      activeBanner: 'Режим линейки активен — ставьте точки на карте',
      totalDistance: 'Общее расстояние',
      pointsCount: 'Точек маршрута',
      undo: 'Отменить точку',
      clear: 'Сбросить',
      startMeasuring: 'Включить линейку',
      stopMeasuring: 'Завершить',
      hint: 'Поставьте минимум 2 точки на карте для расчёта расстояния по прямой.',
      km: 'км',
      mi: 'миль',
    },
    map: {
      standardMode: 'Карта',
      satelliteMode: 'Спутник',
      labelsOverlay: 'Подписи',
      zoomIn: 'Приблизить',
      zoomOut: 'Отдалить',
      worldView: 'Весь мир',
      myLocation: 'Моё местоположение',
      locating: 'Определение...',
      locationDenied: 'Доступ к геолокации отклонён в настройках браузера.',
      locationUnavailable: 'Не удалось определить текущее местоположение.',
      cursorLabel: 'Курсор',
      zoomLabel: 'Масштаб',
      clickHint: 'Нажмите на карту для просмотра координат',
      openPanel: 'Открыть панель',
      closePanel: 'Свернуть панель',
    },
  },
  en: {
    brand: 'MAPWORLD',
    nav: {
      search: 'Search',
      popular: 'Cities',
      saved: 'Saved',
      measure: 'Measure',
      worldMap: 'World Map',
    },
    search: {
      placeholder: 'Country, city, street, or landmark...',
      button: 'Search',
      clear: 'Clear',
      searching: 'Searching locations...',
      emptyInputError: 'Please enter a country, city, street, address, or landmark.',
      noResultsTitle: 'No locations found',
      noResultsHint: 'Check your spelling or try a broader query (e.g., Paris, Tashkent, Tokyo).',
      networkErrorTitle: 'Connection error',
      networkErrorHint: 'Unable to reach the geocoding service. Check your connection and try again.',
      rateLimitError: 'Too many requests in a short time. Please wait a moment and try again.',
      retry: 'Try again',
      resultsCount: 'Search results',
      quickExamplesLabel: 'Try searching',
      examples: ['Paris', 'Tashkent', 'Samarkand', 'Eiffel Tower', 'Tokyo'],
      initialPromptTitle: 'Explore anywhere on Earth',
      initialPromptBody: 'Search for any country, city, street, or click anywhere on the map to inspect coordinates.',
    },
    place: {
      backToResults: 'Back to results',
      coordinates: 'Coordinates',
      latitude: 'Latitude',
      longitude: 'Longitude',
      copyCoords: 'Copy',
      copied: 'Copied',
      country: 'Country',
      region: 'Region',
      city: 'City / Town',
      street: 'Street',
      postcode: 'Postal code',
      category: 'Category',
      population: 'Population',
      elevation: 'Elevation',
      savePlace: 'Save place',
      savedPlace: 'Saved',
      focusOnMap: 'Focus on map',
      returnToWorld: 'World Map',
      inspectingPoint: 'Inspected map point',
      unknownLocation: 'Unlabeled area',
    },
    popular: {
      title: 'Popular cities',
      subtitle: 'Quick jump to major cities across the globe',
      populationShort: 'Pop.',
    },
    saved: {
      title: 'Saved places',
      subtitle: 'Bookmarks stored locally in your browser',
      emptyTitle: 'No saved places yet',
      emptyBody: 'Search for a location or click a point on the map and choose "Save place".',
      remove: 'Remove',
      clearAll: 'Clear all',
    },
    measure: {
      title: 'Distance measurement',
      subtitle: 'Click points on the map to trace a path and calculate distance',
      activeBanner: 'Measure mode active — click points on the map',
      totalDistance: 'Total distance',
      pointsCount: 'Waypoints',
      undo: 'Undo point',
      clear: 'Reset',
      startMeasuring: 'Start measuring',
      stopMeasuring: 'Done',
      hint: 'Place at least 2 points on the map to compute great-circle distance.',
      km: 'km',
      mi: 'mi',
    },
    map: {
      standardMode: 'Map',
      satelliteMode: 'Satellite',
      labelsOverlay: 'Labels',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      worldView: 'World view',
      myLocation: 'My location',
      locating: 'Locating...',
      locationDenied: 'Location access was denied by your browser.',
      locationUnavailable: 'Unable to determine your current location.',
      cursorLabel: 'Cursor',
      zoomLabel: 'Zoom',
      clickHint: 'Click anywhere on the map to inspect coordinates',
      openPanel: 'Explore & Search',
      closePanel: 'Hide panel',
    },
  },
  uz: {
    brand: 'MAPWORLD',
    nav: {
      search: 'Qidiruv',
      popular: 'Shaharlar',
      saved: 'Saqlangan',
      measure: 'Masofa',
      worldMap: 'Dunyo xaritasi',
    },
    search: {
      placeholder: 'Davlat, shahar, ko‘cha yoki manzil...',
      button: 'Topish',
      clear: 'Tozalash',
      searching: 'Joylashuv qidirilmoqda...',
      emptyInputError: 'Davlat, shahar, ko‘cha yoki diqqatga sazovor joy nomini kiriting.',
      noResultsTitle: 'Natija topilmadi',
      noResultsHint: 'Yozuvni tekshiring yoki boshqa so‘rov kiriting (masalan: Paris, Tashkent, Tokyo).',
      networkErrorTitle: 'Tarmoq xatosi',
      networkErrorHint: 'Geokodlash xizmati bilan aloqa o‘rnatib bo‘lmadi. Internetni tekshirib qayta urining.',
      rateLimitError: 'So‘rovlar juda tez yuborildi. Biroz kutib qayta urinib ko‘ring.',
      retry: 'Qayta urinish',
      resultsCount: 'Qidiruv natijalari',
      quickExamplesLabel: 'Namuna so‘rovlar',
      examples: ['Paris', 'Tashkent', 'Samarqand', 'Eiffel Tower', 'Tokyo'],
      initialPromptTitle: 'Yer yuzining istalgan nuqtasini kashf eting',
      initialPromptBody: 'Davlat, shahar, ko‘chani qidiring yoki aniq koordinatalarni ko‘rish uchun xaritaga bosing.',
    },
    place: {
      backToResults: 'Natijalarga qaytish',
      coordinates: 'Koordinatalar',
      latitude: 'Kenglik',
      longitude: 'Uzunlik',
      copyCoords: 'Nusxalash',
      copied: 'Nusxalandi',
      country: 'Davlat',
      region: 'Hudud',
      city: 'Shahar / Tuman',
      street: 'Ko‘cha',
      postcode: 'Pochta indeksi',
      category: 'Toifa',
      population: 'Aholi',
      elevation: 'Balandlik',
      savePlace: 'Joyni saqlash',
      savedPlace: 'Saqlangan',
      focusOnMap: 'Yaqinlashtirish',
      returnToWorld: 'Dunyo xaritasi',
      inspectingPoint: 'Xaritadan tanlangan nuqta',
      unknownLocation: 'Nomsiz hudud',
    },
    popular: {
      title: 'Mashhur shaharlar',
      subtitle: 'Dunyoning yirik shaharlariga tezkor o‘tish',
      populationShort: 'Aholi',
    },
    saved: {
      title: 'Saqlangan joylar',
      subtitle: 'Xatcho‘plar brauzeringizda mahalliy saqlanadi',
      emptyTitle: 'Saqlangan joylar yo‘q',
      emptyBody: 'Qidiruv orqali joy toping yoki xaritadan nuqta tanlab «Joyni saqlash» tugmasini bosing.',
      remove: 'O‘chirish',
      clearAll: 'Hammasini tozalash',
    },
    measure: {
      title: 'Masofa o‘lchash',
      subtitle: 'Masofani hisoblash uchun xaritada nuqtalar belgilang',
      activeBanner: 'O‘lchash rejimi faol — xaritaga nuqta qo‘ying',
      totalDistance: 'Umumiy masofa',
      pointsCount: 'Nuqtalar soni',
      undo: 'Bekor qilish',
      clear: 'Tozalash',
      startMeasuring: 'O‘lchashni boshlash',
      stopMeasuring: 'Tugatish',
      hint: 'Masofani hisoblash uchun xaritada kamida 2 ta nuqta belgilang.',
      km: 'km',
      mi: 'mil',
    },
    map: {
      standardMode: 'Xarita',
      satelliteMode: 'Sun’iy yo‘ldosh',
      labelsOverlay: 'Nomlar',
      zoomIn: 'Yaqinlashtirish',
      zoomOut: 'Uzoqlashtirish',
      worldView: 'Dunyo ko‘rinishi',
      myLocation: 'Mening joylashuvim',
      locating: 'Aniqlanmoqda...',
      locationDenied: 'Brauzerda geolokatsiyaga ruxsat berilmagan.',
      locationUnavailable: 'Joriy joylashuvni aniqlab bo‘lmadi.',
      cursorLabel: 'Kursor',
      zoomLabel: 'Miqyos',
      clickHint: 'Koordinatalarni ko‘rish uchun xaritaga bosing',
      openPanel: 'Qidiruv va joylar',
      closePanel: 'Yopish',
    },
  },
};
