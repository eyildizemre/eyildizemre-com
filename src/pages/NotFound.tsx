import { useUI } from "../i18n/ui";
import MessagePage from "../components/ui/MessagePage";

export default function NotFound() {
    const ui = useUI();
    return <MessagePage label="404" message={ui.notFound.message} />;
}
