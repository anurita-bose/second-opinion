// BUG-013 fix: removed unused `useParams` import (useParams is used inside ChatWindow, not here)
import React from "react";
import ChatWindow from "../components/ChatWindow";

export default function Chat() {
  return <ChatWindow />;
}
