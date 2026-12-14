const typingText = document.querySelector(".typing-text p"),
inpField = document.querySelector(".wrapper .input-field"),
tryAgainBtn = document.querySelector(".content button"),
timeTag = document.querySelector(".time span b"),
mistakeTag = document.querySelector(".mistake span"),
wpmTag = document.querySelector(".wpm span"),
cpmTag = document.querySelector(".cpm span");

let timer,
maxTime = 60,
timeLeft = maxTime,
charIndex = mistakes = isTyping = 0;
const upperLettersArray = ['~', '!', '@', 'ێ', 'چ', '٪', '^', '&', '*', ')', '(', '_', '+', 'ش', 'غ','ع', 'ڵ', ':', 'وو', 'چ', 'ێ', 'ووو', 'ڕ', 'چ ', '<', '؟'];



document.getElementById("updateParagraph").addEventListener("click", () => {
  const selectedPoet = poetChoiceElement.value;
  const selectedBook = bookChoiceElement.value;
  const selectedPoem = poemChoiceElement.value;

  // Fetch and update the chosen poet, book, and poem
  if (selectedPoem) {
    // Find the selected poet in the directoryHierarchy
    const poet = directoryHierarchy.find(item => item.poetName === selectedPoet);

    // Find the selected book in the poet's books
    const book = poet.books.find(item => item.bookName === selectedBook);

    // Find the selected poem in the book's poems
    const poem = book.poems.find(item => item.poemName === selectedPoem);

    // Now you have the chosen poet, book, and poem, do whatever you need to do with them
    // For example, you can update the paragraph with the selected poem's text
    typingText.innerHTML = "";
    poem.paragraph.split("").forEach(char => {
      let span = `<span>${char}</span>`;
      typingText.innerHTML += span;
    });

    typingText.querySelectorAll("span")[0].classList.add("active");
    document.addEventListener("keydown", () => inpField.focus());
    typingText.addEventListener("click", () => inpField.focus());

    // Also, update the authorElement with the selected poet and book
    const authorElement = document.querySelector(".assosiative-text p");
    authorElement.textContent = `${selectedPoet} - ${selectedBook} - ${selectedPoem}`;
  }
});


function initTyping() {
    let characters = typingText.querySelectorAll("span");
    let typedChar = inpField.value.split("")[charIndex];
    if(charIndex < characters.length - 1 && timeLeft > 0) {
        if(!isTyping) {
            timer = setInterval(initTimer, 1000);
            isTyping = true;
        }
        if(typedChar == null) {
            if(charIndex > 0) {
                charIndex--;
                if(characters[charIndex].classList.contains("incorrect")) {
                    mistakes--;
                }
                characters[charIndex].classList.remove("correct", "incorrect");
            }
        } else {
            if(characters[charIndex].innerText == typedChar) {
                characters[charIndex].classList.add("correct");
            } else {
                mistakes++;
                characters[charIndex].classList.add("incorrect");
            }
            charIndex++;
        }
        characters.forEach(span => span.classList.remove("active"));
        characters[charIndex].classList.add("active");
        
        let wpm = Math.round(((charIndex - mistakes)  / 5) / (maxTime - timeLeft) * 60);
        wpm = wpm < 0 || !wpm || wpm === Infinity ? 0 : wpm;
        
        wpmTag.innerText = wpm;
        mistakeTag.innerText = mistakes;
        cpmTag.innerText = charIndex - mistakes;
    } else {
        clearInterval(timer);
        inpField.value = "";
    } 
        const keys = document.getElementsByClassName('key');
        const top = document.getElementsByClassName('top-letters');

      
        for (let i = 0; i < keys.length; i++) {
          const topElement = top[i];
          const keyElement = keys[i];
          const label = keyElement.textContent;
        
          const state = label.includes(characters[charIndex].innerText);
          const nextWord = characters[charIndex].innerText;
          
          // Check if the label is not the same as the next word and its length is not greater than 8
          if (!state || label.length > 8) {
            keyElement.classList.add('notnext');
          } else if (state && label.length < 4) {
            keyElement.classList.remove('notnext');
            keyElement.classList.remove('highlightupper');
            topElement.classList.remove('highlight');
            keys[35].style.color = '#3a3a3a'; 
            keys[46].style.color = '#3a3a3a'; 
          }
        
          var capsState = label.includes(nextWord) && upperLettersArray.includes(nextWord);
          console.log(capsState);
          console.log("is it cap" + capsState);
          console.log("is it the same letter" + label.includes(nextWord));
          console.log("key is" + label);
          console.log("letter is" + nextWord);
          console.log("is it in caps letters" + upperLettersArray.includes(nextWord));
        
          if (capsState) {
            // Apply the caps lock state effects
            keys[35].classList.remove('notnext');
            keys[46].classList.remove('notnext');
            keys[35].style.color = '#49a6bb';
            keys[46].style.color = '#49a6bb';
            keyElement.classList.add('highlightupper');
            topElement.classList.add('highlight');
          } else if (nextWord == ' ') {
            // Handle the case when the next word is a space
            keys[49].classList.remove('notnext');
            keys[35].style.color = '#3a3a3a';
            keys[46].style.color = '#3a3a3a';
          }
        }
        

function initTimer() {
    if(timeLeft > 0) {
        timeLeft--;
        timeTag.innerText = timeLeft;
        let wpm = Math.round(((charIndex - mistakes)  / 5) / (maxTime - timeLeft) * 60);
        wpmTag.innerText = wpm;
    } else {
        clearInterval(timer);
    }
}}

function resetGame() {
    loadParagraph();
    clearInterval(timer);
    timeLeft = maxTime;
    charIndex = mistakes = isTyping = 0;
    inpField.value = "";
    timeTag.innerText = timeLeft;
    wpmTag.innerText = 0;
    mistakeTag.innerText = 0;
    cpmTag.innerText = 0;
}

inpField.addEventListener("input", initTyping);
tryAgainBtn.addEventListener("click", resetGame);


  // List of words to display
var words = ["ئاری", "ئازادیی کەلھوڕی", "ئاغا عینایەت", "ئاھی", "ئەبوو سولەیمان یوونسی کاتب", "ئەبوولقاسم لاھووتی", "ئەحمەد فەوزی", "ئەحمەد موفتیزادە", "ئەحمەد ھەردی", "ئەحمەدی خاسی", "ئەحمەدی نالبەند", "ئەختەر", "ئەخۆل", "ئەدیب", "ئەرسەلان چەڵەبی", "ئەسعەد مەحوی", "ئەسیری", "ئەڵماس خانی کەنۆڵەیی", "ئەمین ئوشنوویی", "ئەمینی عەبدال", "ئیبراھیم ئەحمەد", "ئیبن حاج", "ئێرج خاڵسی", "ئێرج قوبادی", "ئیسماعیل حوسێن پوور", "ئێل بەگی جاف", "بابە حاتەم", "بابە ڕەجەب", "بابە سەرھەنگ دەودان", "بابە لوڕە", "بابە نجووم", "بابەک دەوڵەتی", "باڵووڵ", "بورھان جاھید", "بەختیار زێوەر", "بەدەل بۆسەلی", "بەھیە ماردینی", "بێبەش (شاعیر)", "بیژەن ئەرژەن", "پرتەو", "پەرتەو کرماشانی", "پەرویز بەنەفشی", "پیرباڵ مەحموود", "پیرەمێرد", "پیریۆنس", "تورکەمیر", "تەڵعەت تاھیر", "تەیموور بانیارانی", "جاسمێ جەلیل", "جەلال بەرزنجی", "جەلال مەلەکشا", "جەلالی میرزا کەریم", "جەلی", "جەمال شارباژێڕی", "جەمیل ڕەنجبەر", "جەوھەری", "جیھان ئارا پاوەیی", "چروستانی", "چۆمان ھەردی", "حوسێن محەممەد", "حەیران عەلیشا", "حیشمەت مەنسووری جەمشیدی", "خادیم", "خانای قوبادی", "خواجەی سنەیی", "خەلیفە کەیخەسرەوی ئیمامی", "خەمین", "خەیاڵی", "دڵشاد مەریوانی", "دەروێش نەورۆز سۆرانی", "دەشتی", "زاری", "زاھیر سارایی", "زێوەر", "ڕۆشان لەزگین", "ڕەحیم لوقمانی", "ڕەحیم موعینی کرماشانی", "ڕەشید نەجیب", "ڕەفیق حیلمی", "ڕەفیق سابیر", "ڕەمزی مەلا مارف", "ڕەنج سەنگاوی", "ڕەنجووری", "ژیلا حوسێنی", "سالمی سنە", "ساڵح بێچار", "سانی", "سوارە ئیلخانیزادە", "سۆران کوردستانی", "سەبری بۆتانی", "سەدیق سەفیزادە", "سەعید عیبادەتیان", "سەلیم بەرەکات", "سەی یاقۆ", "سەید ئەحمەدی نەقیب", "سەید قاسم ئەرژەنگ", "سەید کامیل ئیمامی", "سەید محەممەد تاھیر ھاشمی", "سەیدی", "سەیفی شۆشی", "سیامەک یاسمی", "سیاوەش لوتفیکار", "داڕێژە:شاعیرانی کورد", "شاکر فەتاح", "شامل ئەسگەرۆڤ", "شامی کرماشانی", "شاوەیس قولی", "شکۆی حەسەن", "شلێر ڕەشیدی", "شەبانکەرەیی", "شەریف حوسێن پەناھی", "شێخ بابا سمایل بەرزەنجی", "شێخ حسێنی قازی", "شێخ سەلام عازەبانی", "شێخ شەمسەدینێ ئەخلاتی", "شێخ شەھابەدین کاکۆزەکریایی", "شێخ عەبدوڕەحمانی ئاختەپە", "شێخ عەبدولڕەحمانی‌ تاڵەبانی", "شێخ لەتیفی حەفید", "شێخ مارفی نۆدێ", "شێخ مستەفا تەختەیی", "شێخ نووری شێخ ساڵح", "شێخمووس داغتەکین", "شێرکۆ بێکەس", "شیرین کەمال", "ع. ع. شەونم", "عابدینی جاف", "عاجز", "عارف عورفی", "عوسمان سەبری", "عومەر ساڵحی ساحیب", "عومەر سوڵتانی", "عەباس حەقیقی", "عەباس کەمەندی", "عەبدوڕەحمان دوڕڕە", "عەبدولڕەحمان بەگی بابان", "عەبدولڕەحیم ڕەحمی ھەکاری", "عەبدولسەمەد بابەک", "عەزیز شاھڕۆخ", "عەزیزی مەلاڕەش", "عەلی ئەسغەر عەباسی ئارام", "عەلی حەریری", "عەلی حەسەنیانی", "عەلی عەبدولڕەحمان", "عەلی فەتاح دزەیی", "عەونی", "عیزەدین مستەفا ڕەسووڵ", "غوڵامڕەزا ڕەشید یاسمی", "غوڵامڕەزاخان ئەرکەوازی", "غوڵامشا خان", "فاتیح شێخولئیسلامی", "فانی", "فایەق", "فەرمان خەرابەیی", "فەرھاد شاکەلی", "فەریاد شیری", "فەقێ تەیران", "فەقێ قادری ھەمەوەند", "قادر سەیاحی", "قانع", "قەدریجان", "کاردۆخی", "کامەران موکری", "کانی (شاعیر)", "کۆساری", "کۆشکی", "کەژاڵ ئەحمەد", "کەمالی", "کەیفی", "کەیوومەرس عەباسی", "لوتفی", "مارف ئاغایی", "مارف عومەر گوڵ", "محەممەد سەعید نەججاڕی", "محەممەد شێخ حوسێن بەرزنجی", "محەممەد قازی", "محەممەد مورادی", "محەممەد مەولوود مەم", "مستەفا بێسارانی", "موخلیس", "مەدھۆش", "مەزڵووم", "مەلا ئاوارە", "مەلا ئەبووبەکری چۆڕی", "مەلا سەید ئەحمەدی فەیلەسووف", "مەلا عەبدولکەریم مودەریس", "مەلا غەفوور دەباغی", "مەلا مارف کۆکەیی", "مەلا محەممەد ڕەبیعی", "مەلا محەمەدی خاکی", "مەلای باتەیی", "مەلای گەورە", "مەنفی", "مەھاباد قەرەداغی", "مەھجووری کوردستانی", "مینە جاف", "میھرەبان", "ناسر ئاغابرا", "ناسیح حەیدەری", "نەبەز گۆران"];


  // Function to generate random position
  function getRandomPosition() {
    var bodyWidth = document.body.offsetWidth;
    var bodyHeight = document.body.offsetHeight;
    var wordWidth = 150; // Adjust as needed
    var wordHeight = 30; // Adjust as needed

    var posX = Math.floor(Math.random() * (bodyWidth - wordWidth));
    var posY = Math.floor(Math.random() * (bodyHeight - wordHeight));

    return { x: posX, y: posY };
  }

  // Function to create a new word element
  function createWordElement(word) {
    var wordElement = document.createElement('span');
    wordElement.textContent = word;
    wordElement.className = 'animated-word';

    var position = getRandomPosition();
    wordElement.style.left = position.x + 'px';
    wordElement.style.top = position.y + 'px';

    return wordElement;
  }

  // Function to animate the word
  function animateWord(wordElement) {
    // Scale and add shadow
    wordElement.style.transform = 'scale(1.5)';
    wordElement.style.boxShadow = '0 0 10px rgba(0, 0, 0, 0.3)';
    wordElement.style.opacity = '1';

    // Remove scale and shadow gradually
    setTimeout(function() {
      wordElement.style.transform = 'scale(1)';
      wordElement.style.boxShadow = 'none';
    }, 1000);
  }

  // Function to start displaying random words
  function startRandomWords() {
    var container = document.getElementById('word-container');

    // Interval to create and display a new word every 1 second
    var intervalId = setInterval(function() {
      // Create a random word element
      var randomWord = words[Math.floor(Math.random() * words.length)];
      var wordElement = createWordElement(randomWord);

      // Add the word element to the container
      container.appendChild(wordElement);

      // Animate the word element
      animateWord(wordElement);

      // Remove the word element after a specified time (e.g., 3 seconds)
      setTimeout(function() {
        container.removeChild(wordElement);
      }, 10000);

    },600);
  }

  // Start displaying random words
  startRandomWords();

  function openPopup() {
    var overlay = document.getElementById('overlay');
    var overlay2 = document.getElementById('overlay2');
    var popup = document.getElementById('popup');
    overlay.style.opacity = '0.5';
    overlay2.style.opacity = '0.5';
    popup.style.display = 'block';
  }

  function closePopup() {
    var overlay = document.getElementById('overlay');
    var overlay2 = document.getElementById('overlay2');
    var popup = document.getElementById('popup');
    overlay.style.opacity = '1';
    overlay2.style.opacity = '1';
    popup.style.display = 'none';
  }
  
  function openContact() {
    var overlay = document.getElementById('overlay');
    var overlay2 = document.getElementById('overlay2');
    var popup = document.getElementById('contact');
    overlay.style.opacity = '0.5';
    overlay2.style.opacity = '0.5';
    popup.style.display = 'block';
  }

  function closeContact() {
    var overlay = document.getElementById('overlay');
    var overlay2 = document.getElementById('overlay2');
    var popup = document.getElementById('contact');
    overlay.style.opacity = '1';
    overlay2.style.opacity = '1';
    popup.style.display = 'none';
  }

  
  
 
  
  
  function closeMenu() {
    var overlay = document.getElementById('overlay');
    var overlay2 = document.getElementById('overlay2');
    var popup = document.getElementById('menu');
    overlay.style.opacity = '1';
    overlay2.style.opacity = '1';
    popup.style.display = 'none';
  }
  function openMenu() {
    var overlay = document.getElementById('overlay');
    var overlay2 = document.getElementById('overlay2');
    var popup = document.getElementById('menu');
    overlay.style.opacity = '0.5';
    overlay2.style.opacity = '0.5';
    popup.style.display = 'block';
  }
  let shiftPressed = false;

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Shift') {
      shiftPressed = true;
      updateKeyLabels();
      holdKeyPressed()
    } else {
      activateKeyPressed(event.key);
    }
  });
  
  document.addEventListener('keyup', function (event) {
    if (event.key === 'Shift') {
      holdKeyRelease()
      shiftPressed = false;
      updateKeyLabels();
    }
  });

  function updateKeyLabels() {
    const keyLabels = [
      { lower: '`', upper: '~' }, { lower: '١', upper: '!' }, { lower: '٢', upper: '@' }, { lower: '٣', upper: '#' }, { lower: '٤', upper: '$' }, { lower: '٥', upper: '٪' }, { lower: '٦', upper: '^' }, { lower: '٧', upper: '&' }, { lower: '٨', upper: '*' }, { lower: '٩', upper: ')' }, { lower: '٠', upper: '(' }, { lower: '-', upper: '_' }, { lower: '=', upper: '+' },
      { lower: 'ق', upper: '' }, { lower: 'و', upper: 'وو' }, { lower: 'ە', upper: '' }, { lower: 'ر', upper: 'ڕ' }, { lower: 'ت', upper: '' }, { lower: 'ی', upper: 'ێ' }, { lower: 'ئ', upper: '' }, { lower: 'ح', upper: 'ع' }, { lower: 'ۆ', upper: '' }, { lower: 'پ', upper: '' }, { lower: ']', upper: '' }, 
      { lower: 'ا', upper: '' }, { lower: 'س', upper: 'ش' }, { lower: 'د', upper: '' }, { lower: 'ف', upper: '' }, { lower: 'گ', upper: 'غ' }, { lower: 'هـ', upper: '‌‌‌‌' }, { lower: 'ژ', upper: '' }, { lower: 'ک', upper: '' }, { lower: 'ل', upper: 'ڵ' }, { lower: '؛', upper: ':' }, { lower: '"',upper: '\'' }, { lower: '     گۆڕە', upper: 'گۆڕە    ' },
      { lower: 'ز', upper: '' }, { lower: 'خ', upper: '' }, { lower: 'ج', upper: 'چ' }, { lower: 'ڤ', upper: '' }, { lower: 'ب', upper: '' }, { lower: 'ن', upper: '' }, { lower: 'م', upper: '' }, { lower: '،', upper: '>' }, { lower: '.', upper: '<' }, { lower: '/', upper: '؟' },
      { lower: '    گۆڕە', upper: '    گۆڕە' },{ lower: '     جڵەو', upper: ' ' },{ lower: '   فەرمان', upper: '' },{ lower: '   بۆشایی', upper: ' ' },{ lower: '   ئەویدی', upper: ' ' },{ lower: 'دێڕگێڕ   ', upper: ' ' }
    ];

    const keys = document.getElementsByClassName('key');
    for (let i = 0; i < keys.length; i++) {
      const keyElement = keys[i];
      const label = keyLabels[i] ? (shiftPressed ? keyLabels[i].upper : keyLabels[i].lower) : '';
      const topLetters = keyElement.querySelector('.top-letters');
      keyElement.innerHTML = `<span>${topLetters ? '<span class="top-letters">' + topLetters.textContent + '</span><br/>' : ''}${label}</span>`;
    }
  }

  document.addEventListener('keydown', (event) => {
    
    const shiftPressed = event.shiftKey;
    const spacePressed = event.key === ' ';
    activateKeyPressed(event.key, shiftPressed, spacePressed, false, false, false);
  });
  
  function activateKeyPressed(key) {
  
    const keys = document.getElementsByClassName('key');
     if(key==' '){
      keys[49].classList.add('active');
      setTimeout(() => {
        keys[49].classList.remove('active');
      }, 200);

    }else{
    for (let i = 0; i < keys.length; i++) {
      const keyElement = keys[i];
      const label = keyElement.textContent;

      if (label.includes(key)) {
        keyElement.classList.add('active');
  
        // Schedule the removal of the active class after one second
        setTimeout(() => {
          keyElement.classList.remove('active');
        }, 200);
  
        break;
      }
      
   
    }
  }}

  function holdKeyPressed() {
    const keys = document.getElementsByClassName('key');
      const keyElement = keys[36];
      const label = keyElement.textContent;
        keyElement.classList.add('active');
      
    
  }

  function holdKeyRelease() {
    const keys = document.getElementsByClassName('key');
      const keyElement = keys[36];
      const label = keyElement.textContent;
        setTimeout(() => {
          keyElement.classList.remove('active');
        }, 100);
      
    
    }
  
  
  updateKeyLabels(); // Call once to set initial key labels

  