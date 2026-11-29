import React from "react";

export default function StarRecap({stars}) {
  return <div className="stars" aria-label={stars+" dari 3 bintang"}>
    {"★".repeat(stars)}{"☆".repeat(3-stars)}
  </div>;
}
