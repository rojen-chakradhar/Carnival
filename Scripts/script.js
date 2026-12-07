(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const screen = ['titleScreen', 'dialScreen', 'settingsScreen', 'hubScreen', 'gameScreen', 'creditsScreen'];
  const gameFrame = $('#gameFrame');
  const topLine = $('#topline');
  const gameContent = $('#gameContent');
  const toastEl = $('#toast');
  const state = {
    wallet: 100,
    activeGame: null,
    wheelRotation: 0,
    timers: [],
    duckRAF: null,
    duckLastTime: 0,
    duckRound: null,
    settings: {
      master: 70,
      music: 45,
      sfx: 75,
      reducedMotion: false
    },
    audioContext: null,
    toastTimer: null,
    cupRound: null,
    cardRound: null,
    wheelSpinning: false,
    dialogueTimer: null,
    dialogueRunId: 0,
    dialogueTyping: false,
    dialogueSkip: null,
    duckKeyboardAim: {
      x: 0,
      y: 0
    },
    modalReturnFocus: null,
    currentDial: 1,
    tutorialMode: false,
    tutorialComplete: false,
    tutorialGamesCompleted: [],
    levelTenWins: 0,
    settingsReturnScreen: 'titleScreen',
    dialContinueAction: 'tutorial',
    cardGuessSteps: 1
  };
  const gameMeta = {
    cups: {
      title: 'Cup Shuffle',
      desc: 'A pearl has vanished beneath one of the cups.'
    },
    cards: {
      title: 'Guess the Card',
      desc: 'The first card is on the table. Can you read the next?'
    },
    wheel: {
      title: 'Spin the Wheel',
      desc: 'Offer a token and let fortune take its turn.'
    },
    ducks: {
      title: 'Shoot the Ducks',
      desc: 'The ducks are restless. Take your shots carefully.'
    }
  }
})