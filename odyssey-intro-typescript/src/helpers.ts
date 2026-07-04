// takes an amenityList parameter (a Amenity[] type), and checks to see whether at least some of the objects in the array provided contain a name property.
import { Amenity } from "./types"

export const validateFullAmenities = (amenityList: Amenity[]) => amenityList.some(hasOwnPropertyName);

const hasOwnPropertyName = (amenity: Amenity): boolean => "name" in amenity;