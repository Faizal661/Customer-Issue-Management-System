export const getPriorityStyles = (priority: string) => {
  switch (priority.toLowerCase()) {
    case "urgent":
      return "border-red-500 bg-red-100 text-red-700";
    case "high":
      return "border-orange-500 bg-orange-100 text-orange-700";
    case "medium":
      return "border-yellow-500 bg-yellow-100 text-yellow-700";
    default:
      return "border-blue-500 bg-blue-100 text-blue-700";
  }
};
