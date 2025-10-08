import { useEffect } from "react";

export function useCallToolFromPostMessage(
  enabled: boolean = true,
  callTool?: (name: string, params: Record<string, unknown>) => Promise<void>
) {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    const handleMessage = (event: MessageEvent) => {
      console.log("=== POST MESSAGE RECEIVED ===");
      console.log("Origin:", event.origin);
      console.log("Source:", event.source);
      console.log("Data:", event.data);
      console.log("Data Type:", typeof event.data);
      
      // Pretty print if data is an object
      if (typeof event.data === "object" && event.data !== null) {
        console.log("Data (formatted):", JSON.stringify(event.data, null, 2));
        
        // Log individual properties if it's an object
        console.log("Data Properties:");
        Object.entries(event.data).forEach(([key, value]) => {
          console.log(`  ${key}:`, value, `(${typeof value})`);
        });

        // Check if the message contains tool calling information
        const payload = event.data.payload;
        if (event.data.type==='tool' && payload.toolName && callTool) {
          console.log("=== CALLING TOOL FROM POST MESSAGE ===");
          console.log("Tool Name:", payload.toolName);
          console.log("Tool Params:", payload.params || {});
          
          // Call the callTool function with tool name and params
          callTool(payload.toolName, payload.params || {})
            .then(() => {
              console.log("Tool call completed successfully");
            })
            .catch((error) => {
              console.error("Tool call failed:", error);
            });
        }
      }
      
      console.log("Timestamp:", new Date().toISOString());
      console.log("===============================");
    };

    console.log("[useCallToolFromPostMessage] Registering message listener");
    window.addEventListener("message", handleMessage);

    return () => {
      console.log("[useCallToolFromPostMessage] Removing message listener");
      window.removeEventListener("message", handleMessage);
    };
  }, [enabled, callTool]);
}