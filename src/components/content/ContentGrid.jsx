import React from "react";

export default function ContentGrid({children,className=""}) {
  return <div className={`content-grid ${className}`}>{children}</div>;
}
