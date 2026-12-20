import catchAsync from '../helper/catchAsync.js';
import errorApp from '../helper/errorQuery.js';

export const getTourDestination = catchAsync(async (req, res, next) => {
  const lat = req.lat;
  const lng = req.lng;
  const apikey = process.env.GEOAPIFY_API;

  const [destination, hotel] = await Promise.all([
    fetch(
      `https://api.geoapify.com/v2/places?categories=tourism.attraction&filter=circle:${lng},${lat},10000&limit=10&apiKey=${apikey}`,
    ),

    fetch(
      `https://api.geoapify.com/v2/places?categories=accommodation.hotel&filter=circle:${lng},${lat},10000&limit=10&apiKey=${apikey}`,
    ),
  ]);

  const [dataDestination, dataHotel] = await Promise.all([
    destination.json(),
    hotel.json(),
  ]);

  const data = {
    destinations: dataDestination.features,
    hotels: dataHotel.features,
  };

  res.status(200).json({
    status: 'sucsess',
    resultDestination: data.hotels.length,
    resultHotels: data.destinations.length,
    data,
  });
});

export const getLocationAddress = catchAsync(async (req, res, next) => {
  const { search } = req.query;
  const apikey = process.env.GEOAPIFY_API;

  const response = await fetch(
    `https://api.geoapify.com/v1/geocode/autocomplete?text=${search}&type=locality&filter=countrycode:id&lang=id&limit=5&apiKey=${apikey}`,
  );

  if (!response.ok) return next(new errorApp(response.text), response.status);
  const data = await response.json();

  res.status(200).json({
    status: 'sucsess',
    data: data?.features,
  });
});
export const getLocationAddressReverseGeocoding = catchAsync(
  async (req, res, next) => {
    const { lat, lng } = req.query;
    const apikey = process.env.GEOAPIFY_API;

    const response = await fetch(
      `https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lng}&lang=id&apiKey=${apikey}`,
    );

    if (!response.ok) return next(new errorApp(response.text), response.status);
    const data = await response.json();

    res.status(200).json({
      status: 'sucsess',
      data: data?.features?.[0]?.properties,
    });
  },
);
