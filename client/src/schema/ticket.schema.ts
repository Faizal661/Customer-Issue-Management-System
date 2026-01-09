import * as Yup from "yup";

export const ticketSchema = Yup.object({
  title: Yup.string().required("Required"),
  description: Yup.string()
    .min(10, "Details are too short")
    .required("Required"),
  category: Yup.string().required("Required"),
  priority: Yup.string().required("Required"),
});
