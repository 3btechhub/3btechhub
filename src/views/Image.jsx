import ManagementPanel from "../components/Management-Panel.jsx";
export default function Image() {
  return <ManagementPanel title="Image Library" description="Upload and manage reusable images. Media is not published until another profile references it." storageKey="images" fields={[
    {name:"name",label:"Media Name",required:true},{name:"file",label:"Image File",type:"file",accept:"image/*"},{name:"alt",label:"Alternative Text"},{name:"description",label:"Description",type:"textarea"},{name:"tags",label:"Tags"}
  ]} />;
}