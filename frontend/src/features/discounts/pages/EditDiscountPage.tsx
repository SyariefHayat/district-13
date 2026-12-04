import { useParams } from "react-router";
import DiscountFormPage from "./DiscountFormPage";

export default function EditDiscountPage() {
  const { id } = useParams<{ id: string }>();

  return <DiscountFormPage mode="edit" discountId={id} />;
}
