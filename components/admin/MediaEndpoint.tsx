"use client";

import { createContext, useContext } from "react";

/** Where the picker and the uploader send and read images. A brand's admin uses its own host; the console overrides it. */
export const DEFAULT_MEDIA_ENDPOINT = "/admin/api/media";

const MediaEndpointContext = createContext(DEFAULT_MEDIA_ENDPOINT);

export const MediaEndpointProvider = MediaEndpointContext.Provider;
export const useMediaEndpoint = () => useContext(MediaEndpointContext);
