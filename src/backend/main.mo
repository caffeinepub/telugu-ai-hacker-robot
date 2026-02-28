import Array "mo:core/Array";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Order "mo:core/Order";

actor {
  type Sender = {
    #user;
    #ai;
  };

  module Sender {
    public func toText(sender : Sender) : Text {
      switch (sender) {
        case (#user) { "USER" };
        case (#ai) { "AI" };
      };
    };
  };

  type Message = {
    id : Nat;
    sender : Sender;
    content : Text;
    timestamp : Time.Time;
  };

  module Message {
    public func new(sender : Sender, content : Text) : Message {
      {
        id = 0;
        sender;
        content;
        timestamp = Time.now();
      };
    };

    public func compare(message1 : Message, message2 : Message) : Order.Order {
      Int.compare(message1.timestamp, message2.timestamp);
    };
  };

  var counter = 0;
  var messages : [Message] = [];

  func getTimeResponse() : Text {
    let currentTime = Time.now();
    let now = currentTime / 1_000_000_000;
    "ప్రస్తుత సమయం: " # (now % 60).toText();
  };

  func getMotivationalQuote() : Text {
    "మీరు గొప్పగా ఉన్నారు! ఈరోజు ప్రయత్నం చేయడం మానుకోవద్దు.";
  };

  func matchAIResponse(userText : Text) : Text {
    let lowerText = userText;

    if (lowerText.contains(#text "hello")) {
      return "హాయ్! ఎలా ఉన్నారు?";
    };

    if (lowerText.contains(#text "time")) {
      return getTimeResponse();
    };

    if (lowerText.contains(#text "దయ")) {
      return getMotivationalQuote();
    };

    "మీ సందేశాన్ని ఇంగ్లీష్ లో నమోదు చేయండి. తెలుగు భాష ఉపయోగించండి.";
  };

  public shared ({ caller }) func addUserMessage(content : Text) : async {
    userMessage : Message;
    aiMessage : Message;
  } {
    let userMsg = {
      id = counter;
      sender = #user;
      content;
      timestamp = Time.now();
    };

    counter += 1;

    let aiContent = matchAIResponse(content);

    let aiMsg = {
      id = counter;
      sender = #ai;
      content = aiContent;
      timestamp = Time.now();
    };

    counter += 1;

    messages := messages.concat([userMsg, aiMsg]);
    { userMessage = userMsg; aiMessage = aiMsg };
  };

  public query ({ caller }) func getMessages(limit : Nat) : async [Message] {
    let size = messages.size();
    if (size <= limit) { return messages };
    messages.sliceToArray(size - limit, size);
  };

  public shared ({ caller }) func clearConversation() : async () {
    messages := [];
    counter := 0;
  };
};
