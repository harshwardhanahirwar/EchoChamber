const helpData = {
  navigation: {
    "create room": "Click the '+' Start a Room button in the hallway. You can choose between Public (listed) and Private (unlisted) rooms.",
    "profile": "Click your user pill in the navigation bar to access your profile. You can update your bio and password there.",
    "exit": "Click the 'Exit Quietly' button or the LogOut icon in a room to return to the hallway."
  },
  features: {
    "raise hand": "Use the Hand icon in the room's control bar to alert the host that you'd like to speak. A notification will appear for the host.",
    "chat": "Click the MessageCircle icon in the control bar to open the Stage Chat sidebar. Everyone in the room can communicate there.",
    "mute": "If you are a speaker, click the Microphone icon to toggle your mute status.",
    "private": "Private rooms are hidden from the hallway. Hosts can copy the 'Invite' link from the room header to share with friends."
  },
  general: "I am Echo AI, your assistant for Echo Chamber. I can help you with room controls, profile management, and navigation. Try asking 'how to raise hand' or 'how to create a room'!"
};

exports.processQuery = async (req, res) => {
  try {
    const { query } = req.body;
    const lowerQuery = query.toLowerCase();
    
    let response = "";
    
    if (lowerQuery.includes("create") || lowerQuery.includes("start")) {
      response = helpData.navigation["create room"];
    } else if (lowerQuery.includes("profile") || lowerQuery.includes("password") || lowerQuery.includes("bio")) {
      response = helpData.navigation["profile"];
    } else if (lowerQuery.includes("raise") || lowerQuery.includes("hand") || lowerQuery.includes("speak")) {
      response = helpData.features["raise hand"];
    } else if (lowerQuery.includes("chat") || lowerQuery.includes("message")) {
      response = helpData.features["chat"];
    } else if (lowerQuery.includes("mute") || lowerQuery.includes("mic") || lowerQuery.includes("audio")) {
      response = helpData.features["mute"];
    } else if (lowerQuery.includes("private") || lowerQuery.includes("unlisted") || lowerQuery.includes("invite")) {
      response = helpData.features["private"];
    } else if (lowerQuery.includes("leave") || lowerQuery.includes("exit")) {
      response = helpData.navigation["exit"];
    } else {
      response = helpData.general;
    }

    res.json({ text: response });
  } catch (error) {
    res.status(500).json({ message: "AI assistant is currently resting. Please try again later." });
  }
};
