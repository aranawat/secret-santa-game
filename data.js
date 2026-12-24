const namingChallenges = [
  {
    type: "⚡ 30s Hot Seat Naming Sprint",
    text: "Hot Seat Holder: Name 7 Bollywood movies starring Shah Rukh Khan or Salman Khan!",
    rule: "Beat 30s = Draw a Power-Up! Fail = Trade gifts 1-for-1 with the person on your left."
  },
  {
    type: "⚡ 30s Hot Seat Naming Sprint",
    text: "Hot Seat Holder: Name 8 red or green foods/drinks!",
    rule: "Beat 30s = Draw a Power-Up! Fail = Everyone in the circle passes their gift 1 spot to the right."
  },
  {
    type: "⚡ 30s Hot Seat Naming Sprint",
    text: "Hot Seat Holder: Name 6 countries in Europe or Asia!",
    rule: "Beat 30s = Draw a Power-Up! Fail = Trade gifts 1-for-1 with the person sitting across from you."
  },
  {
    type: "⚡ 30s Alphabet Chain",
    text: "Starting with the Hot Seat Holder, go around naming a City from A to H (1 per person) in 30s!",
    rule: "Team succeeds = Everyone passes 1 spot left! Person who gets stuck trades gifts with the starter."
  },
  {
    type: "⚡ 30s Hot Seat Naming Sprint",
    text: "Hot Seat Holder: Name 6 items you always pack for a winter vacation!",
    rule: "Beat 30s = Draw a Power-Up! Fail = Trade gifts 1-for-1 with the shortest person."
  },
  {
    type: "⚡ 30s Hot Seat Clue",
    text: "Hot Seat Holder: Describe 'SNOWMAN', 'BOLLYWOOD', and 'PIZZA' without saying the words!",
    rule: "All 3 guessed in 30s = Draw a Power-Up! Fail = Trade gifts 1-for-1 with the person on your right."
  },
  {
    type: "⚡ 30s Hot Seat Naming Sprint",
    text: "Hot Seat Holder: Name 7 brands of cars or smartphones!",
    rule: "Beat 30s = Draw a Power-Up! Fail = Trade gifts 1-for-1 with whoever is holding the biggest box."
  },
  {
    type: "⚡ 30s Rhyme Battle",
    text: "Hot Seat Holder vs. Person Across: Bounce words that rhyme with 'NIGHT' back and forth for 30s!",
    rule: "Last person to say a valid rhyme before the buzzer wins a Power-Up!"
  }
];

const groupSwapTasks = [
  {
    type: "🗣️ Group Swap Prompt",
    text: "Never have I ever re-gifted a present I received.",
    rule: "Everyone who HAS done it stands up and trades their gift 1-for-1 with another standing player!"
  },
  {
    type: "🗣️ Group Swap Prompt",
    text: "Stand up if you traveled outside the country or state this year.",
    rule: "All standing players trade their current gifts 1-for-1 with each other!"
  },
  {
    type: "🗣️ Group Swap Prompt",
    text: "Stand up if you drank coffee or chai today.",
    rule: "Everyone in the circle passes their current gift 1 spot to the left!"
  },
  {
    type: "🗣️ Group Swap Prompt",
    text: "Never have I ever stayed up past 3:00 AM binge-watching a show.",
    rule: "Everyone who HAS done it trades gifts 1-for-1 with someone who hasn't!"
  },
  {
    type: "🗣️ Group Swap Prompt",
    text: "Stand up if your birthday is between January and June.",
    rule: "All standing players trade gifts 1-for-1 with each other!"
  },
  {
    type: "🗣️ Group Swap Prompt",
    text: "Never have I ever sung karaoke or danced on a table/stage.",
    rule: "Everyone who HAS done it trades gifts 1-for-1 with someone sitting down!"
  },
  {
    type: "🗣️ Group Swap Prompt",
    text: "Stand up if you are wearing red, green, or white right now.",
    rule: "Everyone in the circle passes their current gift 2 spots to the right!"
  },
  {
    type: "🗣️ Group Swap Prompt",
    text: "Never have I ever forgotten someone's name 5 seconds after meeting them.",
    rule: "Everyone who HAS done it rotates their gifts 1 spot clockwise among themselves!"
  }
];

const powerUps = [
  {
    title: "🧊 THE PADLOCK (Shield)",
    desc: "Lock your current gift! Nobody can swap or steal it for the next 2 rounds."
  },
  {
    title: "🎯 SNIPER SWAP",
    desc: "Immediately trade your gift 1-for-1 with ANY player in the room—even if they have a Padlock!"
  },
  {
    title: "🔄 PUPPET MASTER",
    desc: "Force any TWO other players in the circle to trade gifts 1-for-1 right now."
  },
  {
    title: "🌪️ TORNADO PASS",
    desc: "Everyone in the entire circle must immediately pass their current gift 2 spots to the left!"
  },
  {
    title: "👀 X-RAY PEEK",
    desc: "Secretly peek inside 1 wrapped gift (yours or someone else's), then choose whether to trade 1-for-1!"
  },
  {
    title: "↩️ REVERSE UNO CARD",
    desc: "Keep this card! The next time someone tries to swap gifts with you, block it or force them to trade with someone else."
  }
];
