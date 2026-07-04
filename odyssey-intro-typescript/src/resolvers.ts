import { Resolvers } from "./types";
import { validateFullAmenities } from "./helpers";

export const resolvers: Resolvers = {
  Query: {
    // featuredListings: (parent, args, contextValue, info) => {},
    featuredListings: (_, __, { dataSources }) => {
      return dataSources.listingAPI.getFeaturedListings();
    },

    listing: (_, { id }, { dataSources }) => {
      return dataSources.listingAPI.getListing(id);
    },

    listings: (_, { numResults }, { dataSources }) => {
      return dataSources.listingAPI.getListings(numResults ?? 10);
    },
  },

  Listing: {
    // amenities: (parent, args, contextValue, info) => {},
    amenities: ({ id, amenities }, _, { dataSources }) => {
      return validateFullAmenities(amenities)
        ? amenities
        : dataSources.listingAPI.getAmenities(id);
    },
  },
 Mutation: {
  createListing: async (_, { input }, { dataSources }) => {
    try {
      const response = await dataSources.listingAPI.createListing(input);
      return {
        code: 200,
        success: true,
        message: "Listing successfully created!",
        listing: response
      };
    } catch (err) {
      return {
        code: 500,
        success: false,
        message: `Something went wrong: ${err.extensions.response.body}`,
        listing: null
      };
    }
  },
},
};
