// Fictional topology using IPv4 documentation ranges (RFC 5737).
export const officeNetwork = {
  university: "198.51.100.0/24",
  lan: "192.0.2.0/24",
  mask: "255.255.255.0",
  gateway: "192.0.2.1",
  laptop: "192.0.2.20",
  courses: "192.0.2.30",
  programs: "192.0.2.31",
};

export const portalAddress = `http://${officeNetwork.laptop}`;
