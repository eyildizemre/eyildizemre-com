import { pageTitle, useTitle } from "../hooks/useTitle";
import { useUI } from "../i18n/ui";
import MessagePage from "../components/ui/MessagePage";

export default function NotFound() {
    const ui = useUI();
    useTitle(pageTitle("404"));
    return <MessagePage label="404" message={ui.notFound.message} />;
}
