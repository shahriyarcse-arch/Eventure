import React from "react";
import { Compass, Home } from "lucide-react";
import { StatusScreen } from "../components/common/StatusScreen.jsx";

export const NotFound = () => (
  <StatusScreen
    icon={Compass}
    eyebrow="404 error"
    title="This page wandered off."
    message="The page you're looking for doesn't exist or has been moved."
    actions={[{ to: "/", label: "Back to homepage", icon: Home, primary: true }]}
  />
);
