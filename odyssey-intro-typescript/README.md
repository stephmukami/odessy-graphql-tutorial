# (Odyssey Course) Intro to GraphQL with TypeScript

Welcome to the starter code for **Intro to GraphQL with TypeScript**. You can find the [course lessons and instructions](https://apollographql.com/tutorials/intro-typescript) on Odyssey, [Apollo](https://apollographql.com)'s learning platform.

## How to use this repo

The course will walk you step by step on what to do. This codebase is the starting point of your journey!

Navigate to the root of the project directory, and run the following commands.

```
npm install && npm run dev
```

The `final` branch of this repo contains the final stage of the course, with all of the steps and code completed! If you get stuck, you can refer to it and compare your code.

## Getting help

This repo is _not regularly monitored_.

For any issues or problems concerning the course content, please refer to the [Odyssey topic in our community forums](https://community.apollographql.com/tags/c/help/6/odyssey). You can also [join the Apollo Discord](https://discord.gg/graphos).


## Reference documentation

For further reference, please consider the following sections:

* [Official TypeScript documentation](https://www.typescriptlang.org/docs/)


## Side notes:
- The gql tag parses the query so Apollo (or another GraphQL client) can send it to the GraphQL server and manage the response.
- Polling provides near-real-time synchronization with your server by executing your query periodically at a specified interval
- Refetching enables you to refresh query results in response to a particular user action, as opposed to using a fixed interval.
- graph ql server - A server that contains a GraphQL schema and can resolve client-requested operations that are executed against that schema.
- The gql utility we're importing is a tagged template literal, used for wrapping GraphQL strings like the schema definition we're about to import! This converts GraphQL strings into the format that Apollo libraries expect when working with operations and schemas, and it also enables syntax highlighting.
  
- resolver - > A function that populates data for a particular field in a GraphQL schema. The following are its args
- parent: parent is the returned value of the resolver for this field's parent. Useful when dealing with resolver chains.
  
- args: args is an object that contains all GraphQL arguments that were provided for the field by the GraphQL operation. 
  
- contextValue: an object shared across all resolvers that are executing for a particular operation. The resolver needs this argument to share state, like authentication information, a database connection, or a RESTDataSource.
  
- info:contains information about the operation's execution state, including the field name, the path to the field from the root, and more. It's not used as frequently as the others, but it can be useful for more advanced actions like setting cache policies at the resolver level.
- codegen - generates types from graphql schema to do so:
- npm install -D @graphql-codegen/cli @graphql-codegen/typescript @graphql-codegen/typescript-resolvers
  
  "scripts": {
  "generate": "graphql-codegen"
}, - example code in the linked codegen.ts then run npm run generate (run after any change to schema)
- Codegen output has : type of data that enters each resolver, data the resolver returns, properties each resolver has access to
- automatic regeneration of types on schema change:
"dev": "concurrently \"ts-node-dev --respawn --watch ./**/*.graphql ./src/index.ts\" \"npm run generate\"",

- current UI Feature :
- FULL PICTURE
User clicks "Load more"
        │
        ▼
main.js: gql(GET_LISTINGS, { numResults: 20 })
        │  HTTP POST to localhost:4000
        ▼
schema.graphql: validates listings(numResults: Int) exists and fields match
        │
        ▼
resolvers.ts Query.listings: calls listingAPI.getListings(20)
        │
        ▼
listing-api.ts: GET /listings?numResults=20  →  Heroku REST API
        │
        ▼
resolvers.ts Listing.amenities: fires per listing if amenities need fetching
        │
        ▼
Apollo assembles JSON response
        │
        ▼
main.js: listings.map(renderCard) → DOM

1. Subgraphs
A subgraph is an independently developed GraphQL schema and resolver set. Each subgraph represents a specific domain or functionality, like Users, Products, or Orders, allowing teams to work autonomously. Subgraphs make it easy to develop, update, and deploy isolated parts of the API without impacting the entire system.

2. Supergraph
The supergraph is a single, unified GraphQL schema that combines multiple subgraphs. It acts as the single point of access for client applications. When a client sends a query, Apollo Federation’s architecture routes requests to the appropriate subgraphs, aggregates their responses, and sends back a unified result. This approach ensures that client applications experience a seamless API, even if the underlying data and functionality are distributed across multiple services.

3. Apollo Router
The Apollo Router is a high-performance Rust-based server that routes federated GraphQL requests across subgraphs. Replacing the Apollo Gateway, the Apollo Router provides lower latency and is optimized for production environments. When the supergraph receives a query, the router determines which subgraphs are needed, dispatches requests, and assembles a response. This makes the Apollo Router an essential part of a scalable, federated GraphQL architecture.

4. Rover CLI
Rover CLI is Apollo’s command-line tool designed for managing federated GraphQL schemas. Rover can validate, compose, and publish schemas, making it easier to manage federated services. In this example, we’ll use Rover to validate and compose subgraphs into a supergraph.
