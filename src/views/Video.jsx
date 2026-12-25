import ManagementPanel from "../components/Management-Panel.jsx";
export default function Video() {
  return <ManagementPanel title="Video Library" description="Manage reusable video assets and reference them from content profiles." storageKey="videos" fields={[
    {name:"name",label:"Media Name",required:true},{name:"file",label:"Video File",type:"file",accept:"video/*"},{name:"url",label:"Video URL"},{name:"description",label:"Description",type:"textarea"},{name:"tags",label:"Tags"}
  ]} />;
}