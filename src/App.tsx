import React, { useEffect, useState } from "react";
import ExotelCRMWebSDK from "@exotel-npm-dev/exotel-ip-calling-crm-websdk";

const WebPhoneComponent: React.FC = () => {
  const [webPhone, setWebPhone] = useState<any>(null);
  const [status, setStatus] = useState("Initializing...");
  const [hasPermission, setHasPermission] = useState(false);

useEffect(() => {
  (window as any).disableRingTone = true;
  requestMediaPermission();
}, []);


  const requestMediaPermission = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      console.log("🎤 Microphone permission granted");
      setHasPermission(true);
      initWebPhone();
    } catch (err) {
      console.error("❌ Microphone permission denied", err);
      setStatus("Microphone permission required");
      alert("Please allow microphone access to make calls.");
    }
  };

  const initWebPhone = async () => {
    try {
      const crmWebSDK = new ExotelCRMWebSDK(
        import.meta.env.VITE_TOKEN, // JWT from backend
        "196", // user_id
        true,
      );

      const phone = await (crmWebSDK.Initialize as any)(
        handleCallEvents,
        handleRegistration,
        // import.meta.env.VITE_SIP_PASSWORD,
      );

      console.log("✅ WebPhone initialized", phone);
      setWebPhone(phone);
      setStatus("Initialized");
    } catch (err) {
      console.error("❌ Initialize failed:", err);
      setStatus("Init failed");
    }
  };

  const handleCallEvents = (event: any) => {
    console.log("📞 Call event:", event);

    if (event?.callType === "incoming") {
      event.Answer();
    }
  };

  const handleRegistration = (reg: any) => {
    console.log("📡 Registration:", reg);
    if (reg === "registered" || reg?.status === "registered") {
      setStatus("Registered");
    }
  };

  const handleMakeCall = async (event: any) => {
    console.log({ event });
    if (!hasPermission) {
      alert("Microphone permission not granted");
      return;
    }

    if (!webPhone) {
      alert("WebPhone not ready");
      return;
    }

    try {
      setStatus("Calling...");

      await webPhone.MakeCall("919930974558", (event: any) => {
        console.log("📞 Call event:", event);

        // const type = Array.isArray(event) ? event[0] : event;

         if (event?.eventType === "accept_reject") {
      event.Accept(); // required
    }

    if (event?.status === "connected") {
      console.log("CONNECTED");
    }
      });
    } catch (err) {
      console.error("❌ MakeCall error:", err);
      setStatus("Call failed");
    }
  };

  return (
    <div>
      <h2>Exotel Web Phone</h2>
      <p>Status: {status}</p>
      <button onClick={handleMakeCall}>Make Call</button>
    </div>
  );
};

export default WebPhoneComponent;
