const tileDisplay = document.querySelector('.tile');
const keyboard = document.getElementById('key');
const bs = document.getElementById('bs');
const en = document.getElementById('en');
const messageDisplay = document.querySelector('.message');
const messageDisplay2 = document.querySelector('.remessage');
const game = document.querySelector('.game');



const fetchRandomWord = async () => {
    const response = await fetch('dic/dictionary.txt');
    const dictionaryText = await response.text();
    const dictionaryArray = dictionaryText.split('\n').filter(word => word.trim() !== '');
  
    if (dictionaryArray.length > 0) {
      const randomIndex = Math.floor(Math.random() * dictionaryArray.length);
      const randomWord = dictionaryArray[randomIndex];
      console.log('Random Word:', randomWord);
      return { word: randomWord, details: '' };
    } else {
      throw new Error('Dictionary is empty.');
    }
  };
  

let word;
let details;

(async() => {
    try {
        const {
            word: fetchedWord,
            details: fetchedDetails
        } = await fetchRandomWord();
        word = fetchedWord;
        details = fetchedDetails;
        console.log(word);
        console.log(details);
    } catch (error) {
        console.error('Error fetching random word:', error.message);
    }
})();


const keys = [
    'پ',
    'ۆ',
    'ئ',
    'ێ',
    'ی',
    'ت',
    'ر',
    'ڕ',
    'ە',
    'و',
    'ق',
    'ل',
    'ڵ',
    'ک',
    'ژ',
    'هـ',
    'گ',
    'غ',
    'ف',
    'د',
    'س',
    'ش',
    'ا',
    'م',
    'ن',
    'ب',
    'ڤ',
    'چ',
    'ج',
    'خ',
    'ز',
    'ح',
    'خ',

]

const guessRow = [
    ['', '', '', '', ''],
    ['', '', '', '', ''],
    ['', '', '', '', ''],
    ['', '', '', '', ''],
    ['', '', '', '', ''],
    ['', '', '', '', '']
]

let currentRow = 0
let currentTile = 0
let isGameOver = false
let isGameWon = false
let keyboardInput = false
let rowDone = true

guessRow.forEach((guessRow, guessRowIndex) => {
    const rowElement = document.createElement('div')
    rowElement.setAttribute('id', 'guessRow' + guessRowIndex)

    guessRow.forEach((guess, guessIndex) => {
        const tileElement = document.createElement('div')
        tileElement.setAttribute('id', 'guessRow-' + guessRowIndex + '-tile-' + guessIndex)
        tileElement.classList.add('tile')
        rowElement.append(tileElement)
    })
    tileDisplay.append(rowElement)
})

keys.forEach(function(key) {
    const buttonElement = document.createElement('button')
    buttonElement.textContent = key
    buttonElement.setAttribute('id', key)
    buttonElement.addEventListener('click', () => handleClick(key))
    keyboard.append(buttonElement)
})

if ('vibrate' in navigator) {
    // Function to trigger haptic feedback
    function triggerHapticFeedback() {
        // Vibrate for 100 milliseconds
        navigator.vibrate(50);
    }
}

const handleClick = (key) => {
    triggerHapticFeedback()
    console.log(' clicked', key)
    if (keyboardInput === false) {
        return
    }
if (key === 'هـ') {
        addLetter('ه', true)
    }else{addLetter(key)}
    

}


const validLetters = ['ا', 'ب', 'پ', 'ت', 'ج', 'چ', 'خ', 'د', 'ر', 'ڕ', 'ز', 'ژ', 'س', 'ش', 'غ', 'ف', 'ڤ', 'ق', 'ک', 'گ', 'ل', 'ڵ', 'م', 'ن', 'ه', 'و', 'ۆ', 'ی', 'ێ', 'ئ', 'ە'];

const addLetter = (key, isKeyboardInput = false) => {


    if (isGameOver) {
        return; // Exit the function if the game is over
    }
    if (currentTile < 5 && currentRow < 6 && validLetters.includes(key)) {
        const tile = document.getElementById('guessRow-' + currentRow + '-tile-' + currentTile);
        tile.textContent = key;
        guessRow[currentRow][currentTile] = key;
        tile.setAttribute('data', key);
        currentTile++;
        console.log('guessRow', guessRow);


    }
};

const handleKeyPress = (event) => {
    if (keyboardInput === false) {
        return
    }
    const key = event.key;

    if (key === 'Enter') {
        checkRow();
    } else if (key === 'Backspace') {
        deleteLetter();
    } else {
        addLetter(key, true);
    }
};




document.addEventListener('keydown', handleKeyPress);


const deleteLetter = () => {
    triggerHapticFeedback();

    if (isGameOver) {
        return; // Exit the function if the game is over
    }
    if (currentTile > 0) {
        currentTile--
        const tile = document.getElementById('guessRow-' + currentRow + '-tile-' + currentTile)
        tile.textContent = ''
        guessRow[currentRow][currentTile] = ''
        tile.setAttribute('data', '')
    }
}

function disableKeyboardInput(event) {
    event.preventDefault();
  }
  
  // Add event listener to disable keyboard input

const checkRow = async() => {
    if(rowDone  === true){
     rowDone = false
    triggerHapticFeedback()
    const guess = guessRow[currentRow].join('')
    console.log('const check row')
    if (currentTile > 4) {
        console.log('guess is' + guess, 'word is' + word)

        checkWordInDictionary(guess)
        const existsInDictionary = await checkWordInDictionary(guess)
        if (existsInDictionary) {
            console.log("functiony")
            console.log(checkWordInDictionary(guess))

            console.log(currentRow)
            if (word == guess) {
                flipTile()
                showMessage('نایابە')
                console.log('word is correct')
                isGameOver = true
                isGameWon = true
                const winnerDiv = createWinnerDiv(currentRow);
                document.body.appendChild(winnerDiv);
            } else if (currentRow < 5) {
                flipTile()
                currentRow++
                currentTile = 0
                console.log('word is not correct')
                showMessage('وشەیەکی تر هەڵبژێرە')
            } else if (currentRow <= 5) {
                flipTile()
                console.log('game won')
                const loserDiv = createLoserDiv();
                document.body.appendChild(loserDiv);                game.classList.add('disabled-div');
                keyboardInput = false;
                document.addEventListener('keydown', disableKeyboardInput);

              
            }

        } else {
            console.log('word is not in dictionary')
            showMessage('ئەم وشەیە لە فەرهەنگدا نییە')

        }
    
    }}
    rowDone=true

}




let isDisplayingMessage = false;
const showMessage = (message) => {
    if (isDisplayingMessage) {
        return; // Exit the function if a message is currently being displayed
    }

    isDisplayingMessage = true;


    const messageElement = document.createElement('p');
    messageElement.textContent = message;
    messageElement.style.color = 'white'; // Set the text color to black (or any other desired color)
    messageElement.style.fontSize = 'px'; // Set the font size (adjust as needed)

    messageDisplay.append(messageElement);

    setTimeout(() => {
        messageDisplay.removeChild(messageElement);
        isDisplayingMessage = false;
    }, 2000);
};


const addColorToKey = (letter, color) => {
    const key = document.getElementById(letter)
    key.classList.add(color)
}

const flipTile = () => {

    const rowTiles = document.querySelector('#guessRow' + currentRow).childNodes
    let checkWord = word
    const guess = []

    rowTiles.forEach(tile => {
        guess.push({
            letter: tile.getAttribute('data'),
            color: 'grey'
        })
    })

    guess.forEach((guess, index) => {
        if (guess.letter == word[index]) {
            guess.color = 'green'
            checkWord = checkWord.replace(guess.letter, '')
        } else
        if (checkWord.includes(guess.letter)) {
            guess.color = 'yellow'
            checkWord = checkWord.replace(guess.letter, '')
        }

    })



    rowTiles.forEach((tile, index) => {
        setTimeout(() => {
            tile.classList.add('flip')
            tile.classList.add(guess[index].color)
            addColorToKey(guess[index].letter, guess[index].color)

        }, 500 * index)


    })

}

const checkWordInDictionary = async (word) => {
    const response = await fetch('dic/dictionary.txt');
    const dictionaryText = await response.text();
    const dictionaryArray = dictionaryText.split('\n');
    return dictionaryArray.includes(word);
  };
  

window.onload = function() {
    myDiv.classList.remove('disabled-div');
};

// Function to hide the pop-up
function hidePopup() {
    keyboardInput = true;
    triggerHapticFeedback()
    console.log('hide popup')
    document.getElementsByClassName('popup')[0].style.display = 'none';
    myDiv.classList.remove('disabled-div');


}
window.addEventListener("scroll", function() {
    let header = document.querySelector("header");
    header.classList.toggle("sticky", window.scrollY > 0);
});

function showPopup() {
    keyboardInput = false;
    triggerHapticFeedback()
    console.log('show popup')
    document.getElementsByClassName('popup')[0].style.display = 'block';
    document.getElementsByClassName('popup')[0].classList.add('show');
    myDiv.classList.add('disabled-div');
    popup.style.pointerEvents = 'all';

}

function showAbout() {
    keyboardInput = false;
    triggerHapticFeedback()
    document.getElementsByClassName('about')[0].style.display = 'block';
    about.style.display = 'block';
    myDiv.classList.add('disabled-div');
    about.style.pointerEvents = 'all';
    keyboardInput = false;

}

function hideAbout() {
    keyboardInput = true;
    triggerHapticFeedback()
    about.style.display = 'none';
    myDiv.classList.remove('disabled-div');
}

const tipsy = document.createElement('p');

function showTip() {
    triggerHapticFeedback();

    if (currentRow >= 3) {
        if (currentRow === 2) {
            tipsy.textContent = word.slice(0, 1) + "*".repeat(word.length - 1);
          } else if (currentRow === 3) {
            tipsy.textContent = word.slice(0, 2) + "*".repeat(word.length - 2);
          } else if (currentRow === 4) {
            tipsy.textContent = word.slice(0, 3) + "*".repeat(word.length - 3);
          } else if (currentRow === 5) {
            tipsy.textContent = word.slice(0, 4) + "*".repeat(word.length - 4);
          } else  {
            tipsy.textContent = word;
          }        tip.style.display = 'block';
        myDiv.classList.add('disabled-div');
        tip.style.pointerEvents = 'all';
        tip.append(tipsy);
    } else {
        tipsy.textContent = 'لەدوای سێ هەوڵدان، دەتوانی بیرۆکەیەک لەسەر وشەکە وەربگری چەند پیتێکی یەکەمی وشەکە دەبینیت بەپێی ژمارەی هەوڵدانەکانت';
        tip.style.display = 'block';
        myDiv.classList.add('disabled-div');
        tip.style.pointerEvents = 'all';
        tip.append(tipsy);

    }





}

function hideTip() {
    triggerHapticFeedback()
    tip.style.display = 'none';
    myDiv.classList.remove('disabled-div');
    tipsy.remove()
    keyboardInput = true;

}




const backgroundOverlay = document.querySelector('.body');


const myDiv = document.getElementById('body');
const about = document.querySelector('.about');
const popup = document.querySelector('.popup');
const toggleButton = document.getElementById('toggleButton');
const tip = document.querySelector('.tip');
const login = document.querySelector('.loginbox');
const reg = document.querySelector('.reg-box');




let isKeyboardVisible = false;

toggleButton.addEventListener('click', function() {
    triggerHapticFeedback();
    if (isKeyboardVisible) {
        keyboard.style.display = 'none';
        isKeyboardVisible = false;
        keyboard.style.pointerEvents = 'auto';
    } else {
        keyboard.style.display = 'grid';
        keyboard.style.pointerEvents = 'auto';
        isKeyboardVisible = true;
    }
});



const createWinnerDiv = (rowNumber) => {
    console.log('create winner div');
    const div = document.createElement('div');
    div.classList.add('winner');
    const closeButton = document.createElement('span');
    div.appendChild(closeButton);

    const header = document.createElement('h3');
    const rowWord = convertToKurdishWord(`${rowNumber}`);
    console.log(rowWord);
    header.textContent = `پیرۆزە! توانیت بە ` + rowWord + ` هەڵهێنان براوە بیت! `;

    div.appendChild(header);
    console.log('3');
    return div;
};

const createLoserDiv = (rowNumber) => {
    console.log('create winner div');
    const div = document.createElement('div');
    div.classList.add('loser');
    const closeButton = document.createElement('span');
    div.appendChild(closeButton);

    const header = document.createElement('h3');
    header.textContent = 'یارییەکە کۆتایی هات وشەکە بریتی بوو لە ' + word;
    div.appendChild(header);
    const refreshButtonHtml = '<button onclick="refreshPage()" class="playagain">دووبارە یاری بکە</button>';

// Append the refresh button HTML to the div
div.innerHTML += refreshButtonHtml;

    return div;

};


function refreshPage() {
    location.reload();
  }


const convertToKurdishWord = (number) => {
    const wordMap = {
        0: 'یەکەم',
        1: 'دووەم',
        2: 'سێیەم',
        3: 'چوارەم',
        4: 'پێنجەم',
        5: 'شەشەم',
    };

    return wordMap[number] || number.toString();
    setTimeout(() => {
        winnerDiv.style.animationPlayState = 'running';
    }, 100);

    setTimeout(() => {
        winnerDiv.style.display = 'none';
    }, 5000);
};



const displaySuccessMessage = (msg) => {
    if (isDisplayingMessage) {
        return; // Exit the function if a message is currently being displayed
    }

    isDisplayingMessage = false;
    const messageElement = document.createElement('p');
    messageElement.textContent = msg;
    messageElement.style.color = 'white'; // Set the text color to black (or any other desired color)
    messageElement.style.fontSize = 'px'; // Set the font size (adjust as needed)
    console.log(msg);
    messageDisplay.append(messageElement);

    setTimeout(() => {
        messageDisplay.removeChild(messageElement);
        isDisplayingMessage = false;
    }, 3000);
};






