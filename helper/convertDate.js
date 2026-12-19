export const formatDate = (date, simpel) => {
  const options = {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  };
  const simpelOpsi = {
    month: 'short',
    year: 'numeric',
    day: 'numeric',
  };
  const checkOpsi = simpel ? simpelOpsi : options;

  const convertDate = new Date(date);

  return new Intl.DateTimeFormat('id-ID', checkOpsi).format(convertDate);
};
