import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import "filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css";
import "filepond/dist/filepond.min.css";
import { FilePond, registerPlugin } from "react-filepond";

registerPlugin(FilePondPluginImagePreview);

export const SimpleFilePond = () => {
    return (
        <FilePond
            allowMultiple={true}
            maxFiles={3}
            server="/api"
            className="w-md"
            name="files"
            credits={false}
            labelIdle='Drag & Drop your files or <span class="filepond--label-action">Browse</span>'
        />
    );
};
