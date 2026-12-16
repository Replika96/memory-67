// У каждой карточки постоянный id. Новые карточки добавляются в конец.
window.DECK_TOPICS = {
  "1": "Планы и встречи",
  "2": "В магазине и кафе",
  "3": "Транспорт и дорога",
  "4": "Бытовые ситуации",
  "5": "Разговор и уточнения",
  "6": "Предложения и ответы",
  "7": "Звонки и короткие разговоры"
};
window.DECK = [

  // Планы и встречи
  { id: 1, batch: 1, en: "make plans", tr: "/meɪk plænz/", ru: "строить планы", ex: "Let's make plans for the weekend.", exRu: "Давай запланируем что-нибудь на выходные." },
  { id: 2, batch: 1, en: "meet up", tr: "/miːt ʌp/", ru: "встретиться (чтобы провести время вместе)", ex: "Do you want to meet up after work?", exRu: "Хочешь встретиться после работы?" },
  { id: 3, batch: 1, en: "be free", tr: "/biː friː/", ru: "быть свободным (о времени)", ex: "Are you free on Friday evening?", exRu: "Ты свободен в пятницу вечером?" },
  { id: 4, batch: 1, en: "on time", tr: "/ɒn taɪm/", ru: "вовремя, в назначенное время", ex: "Please be there on time.", exRu: "Пожалуйста, приходи вовремя." },
  { id: 5, batch: 1, en: "be running late", tr: "/biː ˌrʌnɪŋ ˈleɪt/", ru: "опаздывать (понимать, что не успеваешь)", ex: "Sorry, I'm running late.", exRu: "Извини, я опаздываю." },
  { id: 6, batch: 1, en: "I'm on my way.", tr: "/aɪm ɒn maɪ weɪ/", ru: "Я уже в пути.", ex: "I'm on my way. See you in ten minutes.", exRu: "Я уже в пути. Увидимся через десять минут." },
  { id: 7, batch: 1, en: "spend time", tr: "/spend taɪm/", ru: "проводить время", ex: "I like to spend time with my friends.", exRu: "Мне нравится проводить время с друзьями." },
  { id: 8, batch: 1, en: "change plans", tr: "/tʃeɪndʒ plænz/", ru: "поменять планы", ex: "It's raining, so we need to change our plans.", exRu: "Идёт дождь, поэтому нам нужно поменять планы." },

  // В магазине и кафе
  { id: 9, batch: 2, en: "try on", tr: "/traɪ ɒn/", ru: "примерить (одежду или обувь)", ex: "Can I try on these shoes?", exRu: "Можно примерить эти туфли?" },
  { id: 10, batch: 2, en: "fit", tr: "/fɪt/", ru: "подходить по размеру", ex: "These jeans don't fit me.", exRu: "Эти джинсы мне не по размеру." },
  { id: 11, batch: 2, en: "on sale", tr: "/ɒn seɪl/", ru: "со скидкой, на распродаже", ex: "I bought this jacket on sale.", exRu: "Я купил эту куртку на распродаже." },
  { id: 12, batch: 2, en: "pay by card", tr: "/peɪ baɪ kɑːd/", ru: "платить картой", ex: "Can I pay by card?", exRu: "Можно оплатить картой?" },
  { id: 13, batch: 2, en: "receipt", tr: "/rɪˈsiːt/", ru: "чек (после оплаты)", ex: "Would you like a receipt?", exRu: "Вам нужен чек?" },
  { id: 14, batch: 2, en: "return", tr: "/rɪˈtɜːn/", ru: "вернуть (покупку)", ex: "I'd like to return this shirt.", exRu: "Я хотел бы вернуть эту рубашку." },
  { id: 15, batch: 2, en: "I'd like…", tr: "/aɪd laɪk/", ru: "Я хотел бы… (вежливая просьба или заказ)", ex: "I'd like a cup of tea, please.", exRu: "Мне чашку чая, пожалуйста." },
  { id: 16, batch: 2, en: "the bill", tr: "/ðə bɪl/", ru: "счёт (в кафе или ресторане)", ex: "Could we have the bill, please?", exRu: "Принесите счёт, пожалуйста." },

  // Транспорт и дорога
  { id: 17, batch: 3, en: "get on", tr: "/ɡet ɒn/", ru: "сесть в автобус, поезд или самолёт", ex: "We got on the wrong bus.", exRu: "Мы сели не в тот автобус." },
  { id: 18, batch: 3, en: "get off", tr: "/ɡet ɒf/", ru: "выйти из автобуса, поезда или самолёта", ex: "Let's get off at the next stop.", exRu: "Давай выйдем на следующей остановке." },
  { id: 19, batch: 3, en: "miss the bus", tr: "/mɪs ðə bʌs/", ru: "опоздать на автобус", ex: "Hurry up or we'll miss the bus.", exRu: "Поторопись, а то мы опоздаем на автобус." },
  { id: 20, batch: 3, en: "go straight ahead", tr: "/ɡəʊ streɪt əˈhed/", ru: "идти прямо (при объяснении дороги)", ex: "Go straight ahead and turn right.", exRu: "Идите прямо, затем поверните направо." },
  { id: 21, batch: 3, en: "change trains", tr: "/tʃeɪndʒ treɪnz/", ru: "пересесть на другой поезд", ex: "We need to change trains in Leeds.", exRu: "Нам нужно пересесть на другой поезд в Лидсе." },
  { id: 22, batch: 3, en: "return ticket", tr: "/rɪˈtɜːn ˌtɪkɪt/", ru: "билет туда и обратно", ex: "A return ticket to York, please.", exRu: "Один билет до Йорка и обратно, пожалуйста." },
  { id: 23, batch: 3, en: "get there", tr: "/ɡet ðeə/", ru: "добраться туда", ex: "How do I get there from here?", exRu: "Как мне туда отсюда добраться?" },
  { id: 24, batch: 3, en: "be delayed", tr: "/biː dɪˈleɪd/", ru: "задерживаться (о рейсе или поезде)", ex: "Our flight is delayed.", exRu: "Наш рейс задерживается." },

  // Бытовые ситуации
  { id: 25, batch: 4, en: "borrow", tr: "/ˈbɒrəʊ/", ru: "взять взаймы (с возвратом)", ex: "Can I borrow your charger?", exRu: "Можно взять твою зарядку на время?" },
  { id: 26, batch: 4, en: "lend", tr: "/lend/", ru: "одолжить кому-то, дать на время", ex: "Can you lend me your bike?", exRu: "Можешь одолжить мне свой велосипед?" },
  { id: 27, batch: 4, en: "look after", tr: "/lʊk ˈɑːftə/", ru: "присматривать за кем-то, заботиться", ex: "Can you look after my cat this weekend?", exRu: "Можешь присмотреть за моим котом в эти выходные?" },
  { id: 28, batch: 4, en: "forget to do something", tr: "/fəˈɡet tə duː ˈsʌmθɪŋ/", ru: "забыть сделать что-то", ex: "I forgot to lock the door.", exRu: "Я забыл запереть дверь." },
  { id: 29, batch: 4, en: "feel better", tr: "/fiːl ˈbetə/", ru: "чувствовать себя лучше", ex: "I feel better today.", exRu: "Сегодня я чувствую себя лучше." },
  { id: 30, batch: 4, en: "make a mistake", tr: "/meɪk ə mɪˈsteɪk/", ru: "совершить ошибку, ошибиться", ex: "I made a mistake in your name.", exRu: "Я допустил ошибку в твоём имени." },
  { id: 31, batch: 4, en: "be careful", tr: "/biː ˈkeəfəl/", ru: "быть осторожным", ex: "Be careful. The floor is wet.", exRu: "Осторожно, пол мокрый." },
  { id: 32, batch: 4, en: "ask for help", tr: "/ɑːsk fə help/", ru: "попросить о помощи", ex: "It's OK to ask for help.", exRu: "Просить о помощи нормально." },

  // Разговор и уточнения
  { id: 33, batch: 5, en: "Could you say that again?", tr: "/kʊd juː seɪ ðæt əˈɡen/", ru: "Можете повторить?", ex: "Sorry, could you say that again?", exRu: "Извините, можете повторить?" },
  { id: 34, batch: 5, en: "speak more slowly", tr: "/spiːk mɔː ˈsləʊli/", ru: "говорить медленнее", ex: "Could you speak more slowly, please?", exRu: "Не могли бы вы говорить медленнее?" },
  { id: 35, batch: 5, en: "How do you spell it?", tr: "/haʊ də juː spel ɪt/", ru: "Как это пишется? (по буквам)", ex: "What's your last name? How do you spell it?", exRu: "Какая у вас фамилия? Как она пишется?" },
  { id: 36, batch: 5, en: "I'm not sure.", tr: "/aɪm nɒt ʃɔː/", ru: "Я не уверен.", ex: "I'm not sure where she lives.", exRu: "Я не уверен, где она живёт." },
  { id: 37, batch: 5, en: "agree with", tr: "/əˈɡriː wɪð/", ru: "соглашаться с кем-то или с чем-то", ex: "I agree with you about the price.", exRu: "Я согласен с тобой насчёт цены." },
  { id: 38, batch: 5, en: "instead of", tr: "/ɪnˈsted əv/", ru: "вместо", ex: "Let's walk instead of taking the bus.", exRu: "Давай пойдём пешком вместо того, чтобы ехать на автобусе." },
  { id: 39, batch: 5, en: "What happened?", tr: "/wɒt ˈhæpənd/", ru: "Что случилось?", ex: "You look upset. What happened?", exRu: "Ты выглядишь расстроенным. Что случилось?" },
  { id: 40, batch: 5, en: "No problem.", tr: "/nəʊ ˈprɒbləm/", ru: "Без проблем. (в ответ на просьбу)", ex: "Can you wait five minutes? — No problem.", exRu: "Можешь подождать пять минут? — Без проблем." },

  // Предложения и ответы
  { id: 41, batch: 6, en: "What are you up to?", tr: "/wɒt ə juː ʌp tuː/", ru: "Чем занимаешься?", ex: "Hi, what are you up to? I'm just making dinner.", exRu: "Привет, чем занимаешься? Я вот готовлю ужин." },
  { id: 42, batch: 6, en: "Do you feel like…?", tr: "/də juː fiːl laɪk/", ru: "Тебе хочется…? (предложение)", ex: "Do you feel like going for a walk?", exRu: "Хочешь прогуляться?" },
  { id: 43, batch: 6, en: "Why don't we…?", tr: "/waɪ dəʊnt wiː/", ru: "Почему бы нам не…?", ex: "Why don't we eat outside?", exRu: "Почему бы нам не поесть на улице?" },
  { id: 44, batch: 6, en: "Shall I…?", tr: "/ʃæl aɪ/", ru: "Мне…? (предложение что-то сделать)", ex: "Shall I open the window?", exRu: "Мне открыть окно?" },
  { id: 45, batch: 6, en: "Would you mind…?", tr: "/wʊd juː maɪnd/", ru: "Не могли бы вы…? (вежливая просьба)", ex: "Would you mind closing the door?", exRu: "Не могли бы вы закрыть дверь?" },
  { id: 46, batch: 6, en: "Could you give me a hand?", tr: "/kʊd juː ɡɪv miː ə hænd/", ru: "Не поможешь мне? (с каким-то делом)", ex: "Could you give me a hand with this box?", exRu: "Поможешь мне с этой коробкой?" },
  { id: 47, batch: 6, en: "Go ahead.", tr: "/ɡəʊ əˈhed/", ru: "Да, конечно. (разрешение что-то сделать)", ex: "Can I sit here? — Go ahead.", exRu: "Можно здесь сесть? — Да, конечно." },
  { id: 48, batch: 6, en: "Help yourself.", tr: "/help jəˈself/", ru: "Угощайся. (можно взять самому)", ex: "There are some biscuits on the table. Help yourself.", exRu: "На столе печенье. Угощайся." },
  { id: 49, batch: 6, en: "I don't mind.", tr: "/aɪ dəʊnt maɪnd/", ru: "Я не против.", ex: "Is it OK if we walk? — I don't mind.", exRu: "Ничего, если мы пойдём пешком? — Я не против." },
  { id: 50, batch: 6, en: "I'd rather…", tr: "/aɪd ˈrɑːðə/", ru: "Я бы предпочёл…", ex: "I'd rather stay at home tonight.", exRu: "Я бы предпочёл сегодня вечером остаться дома." },
  { id: 51, batch: 6, en: "Maybe another time.", tr: "/ˈmeɪbi əˈnʌðə taɪm/", ru: "Может, в другой раз. (мягкий отказ)", ex: "Do you want to come with us? — Thanks, but maybe another time.", exRu: "Хочешь пойти с нами? — Спасибо, но, может, в другой раз." },
  { id: 52, batch: 6, en: "Sounds good.", tr: "/saʊndz ɡʊd/", ru: "Звучит здорово. (в ответ на предложение)", ex: "Let's meet at seven. — Sounds good.", exRu: "Давай встретимся в семь. — Отлично." },
  { id: 53, batch: 6, en: "That works for me.", tr: "/ðæt wɜːks fə miː/", ru: "Мне подходит. (о времени или плане)", ex: "How about Saturday morning? — That works for me.", exRu: "Как насчёт утра субботы? — Мне подходит." },
  { id: 54, batch: 6, en: "Take your time.", tr: "/teɪk jə taɪm/", ru: "Не торопись.", ex: "I'm not ready yet. — Take your time.", exRu: "Я ещё не готов. — Не торопись." },
  { id: 55, batch: 6, en: "Let me know.", tr: "/let miː nəʊ/", ru: "Дай мне знать.", ex: "Let me know if you can come.", exRu: "Дай мне знать, если сможешь прийти." },
  { id: 56, batch: 6, en: "I'll get back to you.", tr: "/aɪl ɡet bæk tə juː/", ru: "Я отвечу тебе позже. (когда будет ответ)", ex: "I need to check my calendar. I'll get back to you tomorrow.", exRu: "Мне нужно свериться с календарём. Я отвечу тебе завтра." },

  // Звонки и короткие разговоры
  { id: 57, batch: 7, en: "Is now a good time?", tr: "/ɪz naʊ ə ɡʊd taɪm/", ru: "Тебе сейчас удобно говорить?", ex: "Hi, it's Ben. Is now a good time?", exRu: "Привет, это Бен. Тебе сейчас удобно говорить?" },
  { id: 58, batch: 7, en: "Can I speak to…?", tr: "/kən aɪ spiːk tə/", ru: "Можно поговорить с…? (по телефону)", ex: "Hello, can I speak to Emma, please?", exRu: "Здравствуйте, можно поговорить с Эммой?" },
  { id: 59, batch: 7, en: "Who's calling?", tr: "/huːz ˈkɔːlɪŋ/", ru: "Кто звонит?", ex: "She's busy right now. Who's calling, please?", exRu: "Она сейчас занята. Скажите, пожалуйста, кто звонит?" },
  { id: 60, batch: 7, en: "Hold on a second.", tr: "/həʊld ɒn ə ˈsekənd/", ru: "Подожди секунду.", ex: "Hold on a second. I'll get my headphones.", exRu: "Подожди секунду. Я возьму наушники." },
  { id: 61, batch: 7, en: "I can't hear you.", tr: "/aɪ kɑːnt hɪə juː/", ru: "Я тебя не слышу.", ex: "I can't hear you. I'm on a noisy bus.", exRu: "Я тебя не слышу. Я в автобусе, здесь шумно." },
  { id: 62, batch: 7, en: "You're on mute.", tr: "/jɔː ɒn mjuːt/", ru: "У тебя выключен микрофон.", ex: "We can see you, but you're on mute.", exRu: "Мы тебя видим, но у тебя выключен микрофон." },
  { id: 63, batch: 7, en: "Can I leave a message?", tr: "/kən aɪ liːv ə ˈmesɪdʒ/", ru: "Можно оставить сообщение?", ex: "If Sam isn't there, can I leave a message?", exRu: "Если Сэма нет, можно оставить сообщение?" },
  { id: 64, batch: 7, en: "Can I call you back?", tr: "/kən aɪ kɔːl juː bæk/", ru: "Можно я тебе перезвоню?", ex: "I'm at the dentist. Can I call you back?", exRu: "Я у стоматолога. Можно я тебе перезвоню?" },
  { id: 65, batch: 7, en: "I have to go.", tr: "/aɪ hæf tə ɡəʊ/", ru: "Мне пора.", ex: "I have to go. My train is here.", exRu: "Мне пора. Мой поезд подошёл." },
  { id: 66, batch: 7, en: "How's it going?", tr: "/haʊz ɪt ˈɡəʊɪŋ/", ru: "Как дела? (неформальное приветствие)", ex: "Hey, how's it going? — Pretty good, thanks.", exRu: "Привет, как дела? — Неплохо, спасибо." },
  { id: 67, batch: 7, en: "Long time no see!", tr: "/lɒŋ taɪm nəʊ siː/", ru: "Давно не виделись!", ex: "Hi, Nina! Long time no see!", exRu: "Привет, Нина! Давно не виделись!" },
  { id: 68, batch: 7, en: "How did it go?", tr: "/haʊ dɪd ɪt ɡəʊ/", ru: "Как всё прошло?", ex: "You had your driving test today. How did it go?", exRu: "У тебя сегодня был экзамен по вождению. Как всё прошло?" },
  { id: 69, batch: 7, en: "Not much.", tr: "/nɒt mʌtʃ/", ru: "Ничего особенного. (в ответ на вопрос о делах)", ex: "What did you do today? — Not much. I stayed at home.", exRu: "Что ты сегодня делал? — Ничего особенного. Я был дома." },
  { id: 70, batch: 7, en: "I'm glad to hear that.", tr: "/aɪm ɡlæd tə hɪə ðæt/", ru: "Рад это слышать.", ex: "I feel better now. — I'm glad to hear that.", exRu: "Мне уже лучше. — Рад это слышать." },
  { id: 71, batch: 7, en: "It was nice talking to you.", tr: "/ɪt wəz naɪs ˈtɔːkɪŋ tə juː/", ru: "Было приятно с тобой поговорить.", ex: "It was nice talking to you. Have a good evening!", exRu: "Было приятно с тобой поговорить. Хорошего вечера!" },
  { id: 72, batch: 7, en: "Take care.", tr: "/teɪk keə/", ru: "Береги себя. (при прощании)", ex: "See you next week. Take care!", exRu: "Увидимся на следующей неделе. Береги себя!" },
];
