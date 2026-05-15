"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { initialState } from "@/lib/mock-data";
import type {
  AppState,
  CsvImport,
  DocumentRecord,
  Listing,
  Message,
  NotificationLog,
  Order,
  Rfq,
  RfqResponse,
  Role,
  SearchLog,
  UnfulfilledDemand,
} from "@/lib/types";
import { id, slugify, todayPlus } from "@/lib/utils";

const STORAGE_KEY = "aerotrace.mvp.state.v1";
const ROLE_KEY = "aerotrace.mvp.role.v1";

type RfqInput = Omit<Rfq, "id" | "status" | "routedSellerIds" | "createdAt" | "updatedAt">;

export function useAeroTraceStore() {
  const [state, setState] = useState<AppState>(initialState);
  const [role, setRoleState] = useState<Role>("guest");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const storedState = window.localStorage.getItem(STORAGE_KEY);
      const storedRole = window.localStorage.getItem(ROLE_KEY) as Role | null;
      if (storedState) setState(JSON.parse(storedState) as AppState);
      if (storedRole) setRoleState(storedRole);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [ready, state]);

  const setRole = useCallback((nextRole: Role) => {
    setRoleState(nextRole);
    window.localStorage.setItem(ROLE_KEY, nextRole);
  }, []);

  const currentUser = useMemo(() => {
    if (role === "guest") return undefined;
    return state.profiles.find((profile) => profile.role === role);
  }, [role, state.profiles]);

  const notify = useCallback((entry: Omit<NotificationLog, "id" | "createdAt" | "status">) => {
    setState((current) => ({
      ...current,
      notificationLogs: [
        {
          ...entry,
          id: id("ntf"),
          status: "mock_sent",
          createdAt: new Date().toISOString(),
        },
        ...current.notificationLogs,
      ],
    }));
  }, []);

  const submitRfq = useCallback(
    (input: RfqInput) => {
      const rfq: Rfq = {
        ...input,
        id: id("rfq"),
        status: "new",
        routedSellerIds: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setState((current) => ({
        ...current,
        rfqs: [rfq, ...current.rfqs],
        notificationLogs: [
          {
            id: id("ntf"),
            userId: input.buyerUserId,
            type: input.aog ? "aog.created" : "rfq.created",
            recipient: input.aog ? "aog@aerotrace.com" : "sourcing@aerotrace.com",
            subject: `${input.aog ? "AOG" : "RFQ"} created: ${input.partNumber}`,
            body: "Mock Resend notification recorded. No external email was sent.",
            status: "mock_sent",
            createdAt: new Date().toISOString(),
          },
          ...current.notificationLogs,
        ],
      }));
      return rfq;
    },
    [],
  );

  const routeRfq = useCallback((rfqId: string, sellerIds: string[], notes: string) => {
    setState((current) => ({
      ...current,
      rfqs: current.rfqs.map((rfq) =>
        rfq.id === rfqId
          ? {
              ...rfq,
              status: "routed",
              routedSellerIds: Array.from(new Set([...rfq.routedSellerIds, ...sellerIds])),
              internalNotes: notes || rfq.internalNotes,
              assignedAdminUserId: "usr_admin",
              updatedAt: new Date().toISOString(),
            }
          : rfq,
      ),
      adminActionLogs: [
        {
          id: id("act"),
          adminUserId: "usr_admin",
          action: "route_rfq",
          entityType: "rfq",
          entityId: rfqId,
          notes: `Routed to ${sellerIds.length} seller(s). ${notes}`,
          createdAt: new Date().toISOString(),
        },
        ...current.adminActionLogs,
      ],
      notificationLogs: [
        {
          id: id("ntf"),
          userId: "usr_admin",
          type: "rfq.routed",
          recipient: "seller-network@aerotrace.mock",
          subject: `RFQ ${rfqId} routed`,
          body: `Mock notification for routed seller inboxes: ${sellerIds.join(", ")}`,
          status: "mock_sent",
          createdAt: new Date().toISOString(),
        },
        ...current.notificationLogs,
      ],
    }));
  }, []);

  const markUnfilled = useCallback((rfqId: string, reason: string) => {
    setState((current) => ({
      ...current,
      rfqs: current.rfqs.map((rfq) =>
        rfq.id === rfqId ? { ...rfq, status: "unfilled", unfilledReason: reason, updatedAt: new Date().toISOString() } : rfq,
      ),
      unfulfilledDemand: [
        {
          id: id("unf"),
          query: current.rfqs.find((rfq) => rfq.id === rfqId)?.partNumber ?? rfqId,
          filtersJson: { reason },
          requestedCount: 1,
          createdAt: new Date().toISOString(),
        },
        ...current.unfulfilledDemand,
      ],
    }));
  }, []);

  const submitRfqResponse = useCallback((response: Omit<RfqResponse, "id" | "createdAt" | "status" | "expiresAt">) => {
    const newResponse: RfqResponse = {
      ...response,
      id: id("rsp"),
      status: "submitted",
      expiresAt: todayPlus(7),
      createdAt: new Date().toISOString(),
    };
    setState((current) => ({
      ...current,
      rfqResponses: [newResponse, ...current.rfqResponses],
      rfqs: current.rfqs.map((rfq) =>
        rfq.id === response.rfqId ? { ...rfq, status: "responses_received", updatedAt: new Date().toISOString() } : rfq,
      ),
      notificationLogs: [
        {
          id: id("ntf"),
          type: "quote.received",
          recipient: "buyer@aerotrace.com",
          subject: `Quote received for ${response.rfqId}`,
          body: "Mock buyer/admin quote notification recorded.",
          status: "mock_sent",
          createdAt: new Date().toISOString(),
        },
        ...current.notificationLogs,
      ],
    }));
    return newResponse;
  }, []);

  const acceptQuote = useCallback((responseId: string) => {
    let order: Order | undefined;
    setState((current) => {
      const response = current.rfqResponses.find((item) => item.id === responseId);
      const rfq = response ? current.rfqs.find((item) => item.id === response.rfqId) : undefined;
      if (!response) return current;
      const platformFee = Math.round(response.price * 0.03);
      order = {
        id: id("ord"),
        buyerUserId: rfq?.buyerUserId ?? "usr_buyer",
        sellerCompanyId: response.sellerCompanyId,
        listingId: response.listingId,
        rfqId: response.rfqId,
        rfqResponseId: response.id,
        quantity: response.quantity,
        itemSubtotal: response.price * response.quantity,
        platformFee,
        shippingCost: response.shippingEstimate,
        taxEstimate: 0,
        total: response.price * response.quantity + platformFee + response.shippingEstimate,
        currency: response.currency,
        paymentStatus: "pending",
        escrowStatus: "not_started",
        orderStatus: "pending_payment",
        inspectionEndsAt: todayPlus(10),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return {
        ...current,
        orders: [order, ...current.orders],
        rfqResponses: current.rfqResponses.map((item) =>
          item.id === responseId ? { ...item, status: "accepted" } : item.rfqId === response.rfqId ? { ...item, status: "rejected" } : item,
        ),
        rfqs: current.rfqs.map((item) =>
          item.id === response.rfqId ? { ...item, status: "quote_accepted", updatedAt: new Date().toISOString() } : item,
        ),
        notificationLogs: [
          {
            id: id("ntf"),
            userId: rfq?.buyerUserId,
            type: "order.created",
            recipient: "orders@aerotrace.com",
            subject: `Order created from quote ${response.id}`,
            body: "Mock payment status set to pending. No Stripe payment was attempted.",
            status: "mock_sent",
            createdAt: new Date().toISOString(),
          },
          ...current.notificationLogs,
        ],
      };
    });
    return order;
  }, []);

  const createListing = useCallback((listing: Omit<Listing, "id" | "slug" | "status" | "featured" | "viewCount">) => {
    const newListing: Listing = {
      ...listing,
      id: id("lst"),
      slug: slugify(`${listing.partNumber}-${listing.title}`),
      status: "draft",
      featured: false,
      viewCount: 0,
    };
    setState((current) => ({
      ...current,
      listings: [newListing, ...current.listings],
      notificationLogs: [
        {
          id: id("ntf"),
          type: "listing.created",
          recipient: "listings@aerotrace.com",
          subject: `Draft listing created: ${listing.partNumber}`,
          body: "Seller draft listing is ready for submission and admin approval.",
          status: "mock_sent",
          createdAt: new Date().toISOString(),
        },
        ...current.notificationLogs,
      ],
    }));
    return newListing;
  }, []);

  const importCsvRows = useCallback((rows: Array<Record<string, string>>) => {
    const validRows = rows.filter((row) => row.title && row.part_number && row.category);
    const invalidRows = rows.length - validRows.length;
    const importedListings = validRows.map((row) => ({
      sellerCompanyId: "cmp_1",
      title: row.title,
      partNumber: row.part_number,
      alternatePartNumbers: row.alternate_part_numbers?.split("|").filter(Boolean) ?? [],
      manufacturer: row.manufacturer || "Unknown",
      categoryId: "cat_1",
      subcategory: row.subcategory || row.category,
      description: row.description || "Imported inventory row pending enrichment.",
      condition: row.condition || "Serviceable",
      availability: row.availability || "In stock",
      price: Number(row.price || 0) || undefined,
      currency: row.currency || "USD",
      rfqOnly: !row.price,
      acceptsOffers: true,
      quantity: Number(row.quantity || 1),
      unit: "each",
      exchangeAccepted: false,
      warranty: "Seller standard terms",
      returnPolicy: "Seller approval required",
      ataChapter: row.ata_chapter || "TBD",
      nsn: row.nsn,
      serialNumber: row.serial_number,
      tagStatus: row.tag_status || "Pending review",
      traceabilityStatus: row.traceability_status || "Pending review",
      documentationSummary: row.documentation_available || "Documents not yet uploaded",
      originLocation: row.location || "Phoenix, AZ",
      hazmat: false,
      exportControlled: false,
      leadTimeDays: Number(row.lead_time_days || 5),
      aogAvailable: row.aog_available === "true",
      aircraftMake: row.aircraft_make || "Unknown",
      aircraftModel: row.aircraft_model || "Unknown",
      documentationAvailable: row.documentation_available === "true",
    }));
    const newListings = importedListings.map((listing) => ({
      ...listing,
      id: id("lst"),
      slug: slugify(`${listing.partNumber}-${listing.title}`),
      status: "draft" as const,
      featured: false,
      viewCount: 0,
    }));
    const csvImport: CsvImport = {
      id: id("csv"),
      sellerCompanyId: "cmp_1",
      fileName: "seller-inventory-upload.csv",
      status: "imported",
      totalRows: rows.length,
      validRows: validRows.length,
      invalidRows,
      createdAt: new Date().toISOString(),
    };
    setState((current) => ({
      ...current,
      listings: [...newListings, ...current.listings],
      csvImports: [csvImport, ...current.csvImports],
    }));
    return csvImport;
  }, []);

  const uploadDocument = useCallback((document: Omit<DocumentRecord, "id" | "uploadedAt" | "status" | "url">) => {
    const newDocument: DocumentRecord = {
      ...document,
      id: id("doc"),
      url: "#",
      status: "pending_review",
      uploadedAt: new Date().toISOString(),
    };
    setState((current) => ({
      ...current,
      documents: [newDocument, ...current.documents],
      notificationLogs: [
        {
          id: id("ntf"),
          type: "document.uploaded",
          recipient: "documents@aerotrace.com",
          subject: `Document uploaded: ${document.fileName}`,
          body: "Mock upload stored as metadata only for MVP.",
          status: "mock_sent",
          createdAt: new Date().toISOString(),
        },
        ...current.notificationLogs,
      ],
    }));
    return newDocument;
  }, []);

  const reviewDocument = useCallback((documentId: string, status: DocumentRecord["status"], notes: string) => {
    setState((current) => ({
      ...current,
      documents: current.documents.map((document) =>
        document.id === documentId
          ? { ...document, status, adminNotes: notes, reviewedAt: new Date().toISOString() }
          : document,
      ),
      adminActionLogs: [
        {
          id: id("act"),
          adminUserId: "usr_admin",
          action: "review_document",
          entityType: "document",
          entityId: documentId,
          notes,
          createdAt: new Date().toISOString(),
        },
        ...current.adminActionLogs,
      ],
    }));
  }, []);

  const logSearch = useCallback((query: string, resultCount: number, filtersJson: Record<string, string | boolean | number> = {}) => {
    const log: SearchLog = {
      id: id("sea"),
      userId: currentUser?.id,
      query,
      filtersJson,
      resultCount,
      createdRfq: false,
      createdAt: new Date().toISOString(),
    };
    setState((current) => ({
      ...current,
      searchLogs: [log, ...current.searchLogs],
      unfulfilledDemand:
        resultCount === 0
          ? [
              {
                id: id("unf"),
                query,
                filtersJson,
                requestedCount: 1,
                createdAt: new Date().toISOString(),
              } satisfies UnfulfilledDemand,
              ...current.unfulfilledDemand,
            ]
          : current.unfulfilledDemand,
    }));
  }, [currentUser?.id]);

  const sendMessage = useCallback((threadId: string, body: string) => {
    const message: Message = {
      id: id("msg"),
      threadId,
      senderUserId: currentUser?.id ?? "usr_guest",
      body,
      flagged: false,
      createdAt: new Date().toISOString(),
    };
    setState((current) => ({
      ...current,
      messages: [...current.messages, message],
      messageThreads: current.messageThreads.map((thread) =>
        thread.id === threadId ? { ...thread, updatedAt: new Date().toISOString() } : thread,
      ),
    }));
    return message;
  }, [currentUser?.id]);

  const resetDemo = useCallback(() => {
    setState(initialState);
    window.localStorage.removeItem(STORAGE_KEY);
  }, []);

  return {
    state,
    role,
    ready,
    currentUser,
    setRole,
    submitRfq,
    routeRfq,
    markUnfilled,
    submitRfqResponse,
    acceptQuote,
    createListing,
    importCsvRows,
    uploadDocument,
    reviewDocument,
    logSearch,
    sendMessage,
    notify,
    resetDemo,
  };
}
