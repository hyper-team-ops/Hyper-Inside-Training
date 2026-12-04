// User-confirmed office topology. External Internet and ZeroTier paths are illustrative.
export const officeNetwork = {
  university: "172.20.16.x",
  lan: "192.168.0.0/24",
  mask: "255.255.255.0",
  gateway: "192.168.0.1",
  laptop: "192.168.0.90",
  courses: "192.168.0.91",
  programs: "192.168.0.92",
};

export const portalAddress = `http://${officeNetwork.laptop}`;
