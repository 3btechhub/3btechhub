import ManagementPanel from "../components/Management-Panel.jsx";
export default function File() {
  return <ManagementPanel title="File Library" description="Upload, name, organize, and manage reusable files." storageKey="files" fields={[
    {name:"name",label:"File Name",required:true},{name:"file",label:"Upload File",type:"file"},{name:"description",label:"Description",type:"textarea"},{name:"tags",label:"Tags"}
  ]} />;
}