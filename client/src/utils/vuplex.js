export const sendMessageToCSharp = (sender, event) => {
  // This object passed to postMessage() automatically gets serialized as JSON
  // and is emitted via the C# MessageEmitted event. This API mimics the window.postMessage API.
  window.vuplex.postMessage({
    sender: sender,
    event: event,
  });
};

export const addMessageTypeListener = () => {
  window.vuplex.addEventListener("message", function (event) {
    let json = event.data.parse();
    return JSON.parse(json).type;
  });
};
