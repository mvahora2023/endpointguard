import java.nio.file.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.io.IOException;

public class Lab {
    static final List<String> warnings = new ArrayList<>();
    static Map<String,String> row(String... pairs) {
        Map<String,String> m = new LinkedHashMap<>();
        for(int i=0;i<pairs.length;i+=2) m.put(pairs[i],pairs[i+1]);
        return m;
    }
    static List<Map<String,String>> read(Path dir, String file, String header) throws IOException {
        Path path=dir.resolve(file);
        if(Files.size(path)>1_000_000) throw new IOException("Fixture too large: "+file);
        List<String> lines=Files.readAllLines(path, StandardCharsets.UTF_8);
        if(lines.isEmpty() || !lines.get(0).equals(header)) throw new IOException("Invalid header: "+file);
        String[] keys=header.split("\t");
        List<Map<String,String>> result=new ArrayList<>();
        Set<String> ids=new HashSet<>();
        for(int n=1;n<lines.size();n++){
            String[] fields=lines.get(n).split("\t",-1);
            if(fields.length!=keys.length || !fields[0].matches("[A-Z]+-[0-9]+") || !ids.add(fields[0])){
                warnings.add(file+" line "+(n+1)+": rejected malformed or duplicate record"); continue;
            }
            Map<String,String> r=new LinkedHashMap<>();
            for(int i=0;i<keys.length;i++) r.put(keys[i],fields[i].strip());
            result.add(r);
        }
        return result;
    }
    static boolean one(String value,String... options){return Arrays.asList(options).contains(value);}
    static int number(String s,int min,int max){
        try{int n=Integer.parseInt(s);return n>=min && n<=max?n:-1;}catch(NumberFormatException e){return -1;}
    }
    static long count(List<Map<String,String>> rows,String field,String value){
        return rows.stream().filter(r->value.equals(r.get(field))).count();
    }
    static Map<String,String> find(List<Map<String,String>> rows,String id){
        return rows.stream().filter(r->id.equals(r.get("id"))).findFirst().orElse(Map.of());
    }
    static String json(Object value){
        if(value instanceof Map<?,?> m){
            StringJoiner j=new StringJoiner(",","{","}");
            m.entrySet().stream().sorted(Comparator.comparing(e->String.valueOf(e.getKey()))).forEach(e->j.add(json(e.getKey())+":"+json(e.getValue())));return j.toString();
        }
        if(value instanceof Collection<?> c){
            StringJoiner j=new StringJoiner(",","[","]");c.forEach(v->j.add(json(v)));return j.toString();
        }
        if(value instanceof Number || value instanceof Boolean)return value.toString();
        StringBuilder s=new StringBuilder("\"");
        for(char c: String.valueOf(value).toCharArray()){
            if(c=='"' || c=='\\')s.append('\\').append(c);
            else if(c<32 || c=='<' || c=='>' || c=='&' || c==0x2028 || c==0x2029)s.append(String.format("\\u%04x",(int)c));
            else s.append(c);
        }
        return s.append('"').toString();
    }
    static void check(boolean ok,String name){
        if(!ok)throw new AssertionError(name);System.out.println("PASS "+name);
    }
    public static void main(String[] args) throws IOException {
        Path input=Path.of(args.length>0?args[0]:"fixtures");
        Map<String,Object> data=build(input);
        if(args.length>1 && args[1].equals("--test")){test(input,data);return;}
        Path output=Path.of(args.length>1?args[1]:"docs/data.js");
        Files.writeString(output,"window.LAB_DATA = "+json(data)+";\n",StandardCharsets.UTF_8);
        System.out.println("Wrote "+output+"; input warnings="+warnings.size());
    }
    static void finding(List<Map<String,String>> f,Map<String,String> r,String type,String issue,String severity,String action){
        f.add(row("id",r.get("id")+"-"+(f.size()+1),"subject",r.get("id"),"client",r.get("client"),"type",type,"issue",issue,"severity",severity,"action",action));
    }
    static void identity(Map<String,String> u,List<Map<String,String>> f){
        int start=f.size();
        String state=u.get("state"), role=u.get("role"), perm=u.get("permission"), mfa=u.get("mfa");
        boolean unknown=u.get("client").isBlank() || !one(state,"Active","Disabled") || !one(role,"Staff","Support") || !one(perm,"Standard","Support","Admin","None");
        if(unknown)finding(f,u,"Identity","Missing or invalid identity evidence","Unknown","Verify account inventory before approval.");
        if("Disabled".equals(state) && one(perm,"Standard","Support","Admin"))finding(f,u,"Identity","Disabled account retains access","High","Escalate; verify access revocation and approved offboarding.");
        if("Active".equals(state)){
            if("No".equals(mfa))finding(f,u,"Identity","MFA disabled","High","Verify identity; coordinate approved MFA enrollment.");
            else if(!"Yes".equals(mfa)){unknown=true;finding(f,u,"Identity","MFA evidence unknown","Unknown","Request verified MFA status; do not assume compliance.");}
            if(one(role,"Staff","Support") && one(perm,"Standard","Support","Admin","None") &&
                !(role.equals("Staff") && perm.equals("Standard") || role.equals("Support") && perm.equals("Support"))){
                finding(f,u,"Identity","Admin".equals(perm)||role.equals("Staff")&&perm.equals("Support")?"Excess privilege":"Role access mismatch","High","Confirm role and ticket approval; propose least-privilege access.");
            }
        }
        u.put("assessment",f.subList(start,f.size()).stream().anyMatch(x->x.get("severity").equals("High"))?"At risk":unknown?"Unknown":"Compliant");
    }
    static void endpoint(Map<String,String> d,List<Map<String,String>> users,List<Map<String,String>> f){
        int start=f.size();
        var owner=find(users,d.get("owner"));
        boolean unknown=!"Present".equals(d.get("evidence")) || !one(d.get("encryption"),"Yes","No") || !one(d.get("updates"),"Current","Outdated") || owner.isEmpty() || !d.get("client").equals(owner.get("client")) || d.get("client").isBlank();
        if(unknown)finding(f,d,"Device","Missing or invalid device evidence","Unknown","Collect verified inventory; hold compliance approval.");
        if("Present".equals(d.get("evidence"))){
            if("No".equals(d.get("encryption")))finding(f,d,"Device","Encryption disabled","High","Escalate to endpoint team; verify approved encryption plan.");
            if("Outdated".equals(d.get("updates")))finding(f,d,"Device","Updates overdue","Medium","Schedule approved updates and verify the next report.");
        }
        d.put("assessment",f.subList(start,f.size()).stream().anyMatch(x->one(x.get("severity"),"High","Medium"))?"Noncompliant":unknown?"Unknown":"Compliant");
    }
    static Map<String,Object> build(Path dir)throws IOException{
        warnings.clear();
        var users=read(dir,"users.tsv","id\tclient\trole\tstate\tmfa\tpermission");
        var devices=read(dir,"devices.tsv","id\tclient\towner\tencryption\tupdates\tevidence");
        var audit=read(dir,"audit.tsv","id\ttime\tuser\taction\tbefore\tafter\tresult");
        List<Map<String,String>> findings=new ArrayList<>();
        users.forEach(u->identity(u,findings));devices.forEach(d->endpoint(d,users,findings));
        for(var a:audit){
            if(find(users,a.get("user")).isEmpty() || !a.get("time").matches("([01][0-9]|2[0-3]):[0-5][0-9]") ||
                !one(a.get("action"),"Onboarding","Permission review","Offboarding") || !one(a.get("before"),"None","Standard","Support","Admin") ||
                !one(a.get("after"),"None","Standard","Support","Admin") || !one(a.get("result"),"Dry-run approved","Dry-run proposed") ||
                ("Offboarding".equals(a.get("action")) && !"None".equals(a.get("after")))){
                a.put("result","Unknown");warnings.add(a.get("id")+": invalid audit evidence");
            }
        }
        Map<String,Object> result=new LinkedHashMap<>();
        result.put("users",users);result.put("devices",devices);result.put("findings",findings);result.put("audit",audit);
        result.put("metrics",Map.of("users",users.size(),"atRisk",count(users,"assessment","At risk"),"devices",devices.size(),"compliant",count(devices,"assessment","Compliant"),"unknownDevices",count(devices,"assessment","Unknown"),"findings",findings.size(),"high",count(findings,"severity","High")));
        result.put("warnings",List.copyOf(warnings));return result;
    }
    @SuppressWarnings("unchecked")
    static void test(Path dir,Map<String,Object> data)throws IOException{
        var users=(List<Map<String,String>>)data.get("users");
        var devices=(List<Map<String,String>>)data.get("devices");
        var findings=(List<Map<String,String>>)data.get("findings");
        var audit=(List<Map<String,String>>)data.get("audit");
        check(find(users,"U-01").get("assessment").equals("Compliant") && find(devices,"EP-01").get("assessment").equals("Compliant"),"compliant identity and device");
        check(findings.stream().anyMatch(f->f.get("subject").equals("U-02") && f.get("issue").equals("Excess privilege")),"excess privilege");
        check(findings.stream().anyMatch(f->f.get("subject").equals("U-03") && f.get("issue").equals("MFA disabled")),"disabled MFA");
        check(find(users,"U-04").get("assessment").equals("Compliant") && find(users,"U-07").get("assessment").equals("At risk") && find(audit,"A-03").get("after").equals("None"),"offboarding / retained access");
        check(find(users,"U-05").get("assessment").equals("Unknown") && find(devices,"EP-05").get("assessment").equals("Unknown"),"missing evidence stays unknown");
        check(find(devices,"EP-03").get("assessment").equals("Noncompliant"),"outdated unencrypted device");
        check(audit.size()==3 && audit.stream().allMatch(a->a.get("result").startsWith("Dry-run") && !find(users,a.get("user")).isEmpty()),"audit references and outcomes");
        check(users.size()==7 && count(users,"assessment","At risk")==3 && count(devices,"assessment","Compliant")==4 && findings.size()==7,"fixture dashboard counts");
        var malformed=new LinkedHashMap<>(find(users,"U-01"));malformed.put("mfa","garbage");
        identity(malformed,new ArrayList<>());check(malformed.get("assessment").equals("Unknown"),"invalid field unknown");
        Path temp=Files.createTempDirectory("eg-test");
        try{
            Files.writeString(temp.resolve("bad.tsv"),"id\tvalue\nX-01\tok\nX-01\tdup\nX-02\n");
            warnings.clear();check(read(temp,"bad.tsv","id\tvalue").size()==1 && warnings.size()==2,"malformed and duplicate rows rejected");
        }finally{Files.deleteIfExists(temp.resolve("bad.tsv"));Files.deleteIfExists(temp);}
    }
}
