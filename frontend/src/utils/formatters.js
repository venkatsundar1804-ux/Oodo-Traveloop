export const formatDate = (value) => new Date(value).toLocaleDateString();

export const formatDateRange = (startDate, endDate) =>
  `${formatDate(startDate)} - ${formatDate(endDate)}`;

export const formatTimestamp = (value) =>
  new Date(value).toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short"
  });
